import { readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

import { INSTRUMENTER_CONSTANTS } from '@stryker-mutator/api/core';

import type { SpecRunnerPort, SpecsToRun } from '../../application/contracts';
import { DefectError } from '../../application/errors';
import type { MutantCoverage, SpecRun } from '../../domain/spec-run/value-objects';
import { SpecRunStatus } from '../../domain/spec-run/value-objects';
import { COVERAGE_FILE_NAME } from './coverage-file.constants.ts';
import { mutantCoverageSchema } from './dtos/mutant-coverage.dto.ts';
import { HIT_LIMIT_EXIT_CODE, HIT_LIMIT_VARIABLE } from './hit-limit.constants.ts';
import { MUTATION_CONFIG_FILE_NAME } from './mutation-config.constants.ts';
import { selectNamedVariables } from './named-variables.utils.ts';
import { holdRunFolder, removeAbandonedRunFolders } from './run-folder.utils.ts';
import { readStreamText } from './stream-text.utils.ts';

interface BunTestSpecRunnerOptions {
  readonly environment: Readonly<Record<string, string | undefined>>;
  readonly tempFolderPath: string;
  readonly unitFolderPath: string;
}

interface FinishedRun {
  readonly exitCode: number;
  readonly failureText: string;
}

enum BunTestExitCode {
  Passed = 0,
}

const PASSED_ON_VARIABLE_NAMES = [
  'HOME',
  'PATH',
] as const;

const TEMP_FOLDER_VARIABLE = 'TMPDIR';

// Why: only a runaway run of the specs writes this much error output, and a mutant's verdict needs
// none of what is cut.
const OUTPUT_LIMIT_BYTES = 268_435_456;

const configOption = `--config=./${MUTATION_CONFIG_FILE_NAME}`;

// Why: the preload ends the run when its worker dies, which leaves no runner to call it off.
const preloadOption = `--preload=${join(import.meta.dir, '../../../../entrypoints/end-with-worker/main.ts')}`;

// Why: the preload names each case's spec to Stryker's instrumented code, and writes the hits it
// counted where the runner reads them.
const recordingOption = `--preload=${join(import.meta.dir, '../../../../entrypoints/record-coverage/main.ts')}`;

// Why: the preload ends the run the moment the active mutant passes its hit limit.
const limitingOption = `--preload=${join(import.meta.dir, '../../../../entrypoints/limit-hits/main.ts')}`;

// Why: a mutant's verdict needs no case past the first failure.
const COMMAND = [
  'bun',
  configOption,
  'test',
  '--bail',
  limitingOption,
] as const;

const readCoverage = (unitFolderPath: string): MutantCoverage => {
  const coveragePath = join(unitFolderPath, COVERAGE_FILE_NAME);

  try {
    // Stryker disable next-line StringLiteral: JSON.parse reads bytes as UTF-8 when no encoding is named
    const coverageText = readFileSync(coveragePath, 'utf8');

    rmSync(coveragePath);

    return mutantCoverageSchema.parse(JSON.parse(coverageText));
  } catch (error) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    throw new DefectError(`bun test left no coverage to read in ${unitFolderPath}`, {
      cause: error,
    });
  }
};

const createBunTestSpecRunnerAdapter = ({
  environment,
  tempFolderPath,
  unitFolderPath,
}: BunTestSpecRunnerOptions): SpecRunnerPort => {
  removeAbandonedRunFolders(tempFolderPath);

  const passedOnVariables = selectNamedVariables({
    environment,
    names: PASSED_ON_VARIABLE_NAMES,
  });

  const runBunTest = async (specs: SpecsToRun, signal: AbortSignal): Promise<FinishedRun> => {
    try {
      // Why: `--bail` and a timeout end the run before the specs remove the folders they made.
      using runFolder = holdRunFolder(tempFolderPath);
      const running = Bun.spawn(
        [
          ...COMMAND,
          ...(specs.isCoverageRecorded
            ? [
                preloadOption,
                recordingOption,
              ]
            : [
                preloadOption,
              ]),
          ...specs.specPaths.map((specPath) => `./${specPath}`),
        ],
        {
          cwd: unitFolderPath,
          env: {
            ...passedOnVariables,
            [TEMP_FOLDER_VARIABLE]: runFolder.path,
            // Why: a run with no hit limit runs with one no count passes.
            [HIT_LIMIT_VARIABLE]: String(specs.hitLimit ?? Number.POSITIVE_INFINITY),
            // Stryker disable next-line ConditionalExpression: Bun leaves out a variable set to undefined, so the specs see the same variables either way
            ...(specs.activeMutantId === undefined
              ? {}
              : {
                  [INSTRUMENTER_CONSTANTS.ACTIVE_MUTANT_ENV_VARIABLE]: specs.activeMutantId,
                }),
          },
          signal,
          stderr: 'pipe',
          stdin: 'pipe',
          stdout: 'ignore',
        },
      );
      const [failureText, exitCode] = await Promise.all([
        readStreamText({
          limitBytes: OUTPUT_LIMIT_BYTES,
          stream: running.stderr,
        }),
        running.exited,
      ]);

      return {
        exitCode,
        failureText,
      };
    } catch (error) {
      // Stryker disable next-line StringLiteral: the message only a person reads
      throw new DefectError(`bun test could not run in ${unitFolderPath}`, {
        cause: error,
      });
    }
  };

  const reportPassed = (specs: SpecsToRun): SpecRun =>
    specs.isCoverageRecorded
      ? {
          coverage: readCoverage(unitFolderPath),
          status: SpecRunStatus.Passed,
        }
      : {
          status: SpecRunStatus.Passed,
        };

  return {
    runSpecs: async (specs, context) => {
      // Why: `bun test` named no spec runs every spec of the unit.
      if (specs.specPaths.length === 0) {
        return {
          status: SpecRunStatus.Passed,
        };
      }

      const timeoutSignal = AbortSignal.timeout(context.timeoutMs);
      const run = await runBunTest(
        specs,
        AbortSignal.any([
          context.signal,
          timeoutSignal,
        ]),
      );

      // Why: a run past its hit limit runs away as one past its time does,
      // and Stryker counts both as a timeout.
      if (timeoutSignal.aborted || run.exitCode === HIT_LIMIT_EXIT_CODE) {
        return {
          status: SpecRunStatus.TimedOut,
        };
      }

      return run.exitCode === BunTestExitCode.Passed
        ? reportPassed(specs)
        : {
            failureText: run.failureText,
            status: SpecRunStatus.Failed,
          };
    },
  };
};

export { createBunTestSpecRunnerAdapter };
