import { join } from 'node:path';

import { INSTRUMENTER_CONSTANTS } from '@stryker-mutator/api/core';

import type { SpecRunnerPort, SpecsToRun } from '../../application/contracts';
import { DefectError } from '../../application/errors';
import { SpecRunStatus } from '../../domain/spec-run/value-objects';
import { MUTATION_CONFIG_FILE_NAME } from './mutation-config.constants.ts';
import { selectNamedVariables } from './named-variables.utils.ts';
import { readStreamText } from './stream-text.utils.ts';

interface BunTestSpecRunnerOptions {
  readonly environment: Readonly<Record<string, string | undefined>>;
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
  'TMPDIR',
] as const;

// Why: only a runaway run of the specs writes this much error output, and a mutant's verdict needs
// none of what is cut.
const OUTPUT_LIMIT_BYTES = 268_435_456;

const configOption = `--config=./${MUTATION_CONFIG_FILE_NAME}`;

// Why: the preload ends the run when its worker dies, which leaves no runner to call it off.
const preloadOption = `--preload=${join(import.meta.dir, '../../../../entrypoints/end-with-worker/main.ts')}`;

// Why: a mutant's verdict needs no case past the first failure.
const COMMAND = [
  'bun',
  configOption,
  'test',
  '--bail',
  preloadOption,
] as const;

const createBunTestSpecRunnerAdapter = ({
  environment,
  unitFolderPath,
}: BunTestSpecRunnerOptions): SpecRunnerPort => {
  const passedOnVariables = selectNamedVariables({
    environment,
    names: PASSED_ON_VARIABLE_NAMES,
  });

  const runBunTest = async (specs: SpecsToRun, signal: AbortSignal): Promise<FinishedRun> => {
    try {
      const running = Bun.spawn(
        [
          ...COMMAND,
          ...specs.specPaths.map((specPath) => `./${specPath}`),
        ],
        {
          cwd: unitFolderPath,
          env: {
            ...passedOnVariables,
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

      if (timeoutSignal.aborted) {
        return {
          status: SpecRunStatus.TimedOut,
        };
      }

      return run.exitCode === BunTestExitCode.Passed
        ? {
            status: SpecRunStatus.Passed,
          }
        : {
            failureText: run.failureText,
            status: SpecRunStatus.Failed,
          };
    },
  };
};

export { createBunTestSpecRunnerAdapter };
