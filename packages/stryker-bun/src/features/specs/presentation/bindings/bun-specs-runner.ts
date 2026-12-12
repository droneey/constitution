import { join, relative } from 'node:path';

import type {
  DryRunOptions,
  DryRunResult,
  MutantRunOptions,
  MutantRunResult,
  TestResult,
  TestRunner,
  TestRunnerCapabilities,
} from '@stryker-mutator/api/test-runner';
import { DryRunStatus, MutantRunStatus, TestStatus } from '@stryker-mutator/api/test-runner';

import type { SpecSettingsDetails } from '../../application/errors';
import { SpecSettingsError, SpecSettingsFailure } from '../../application/errors';
import type { CallContext } from '../../application/types';
import type {
  FindUnitSpecsUseCase,
  RunSpecsUseCase,
  SelectedSpecsRun,
} from '../../application/use-cases/queries';
import { SpecRunStatus } from '../../domain/spec-run/value-objects';
import type { UnitSpecs } from '../../domain/unit-specs/value-objects';
import { UnitRelativePath } from '../../domain/unit-specs/value-objects';
import {
  describeMalformed,
  describeMissing,
  describeTooDeep,
  describeTooLarge,
  describeUnparsable,
} from './bun-specs-runner.messages.ts';

interface BunSpecsRunnerDependencies {
  readonly findUnitSpecs: FindUnitSpecsUseCase;
  readonly runSpecs: RunSpecsUseCase;
  readonly unitFolderPath: string;
}

const describeSpecSettingsFailure = (details: SpecSettingsDetails): string => {
  switch (details.code) {
    case SpecSettingsFailure.Missing:
      return describeMissing(details.fileName);
    case SpecSettingsFailure.Unparsable:
      return describeUnparsable(details.fileName);
    case SpecSettingsFailure.Malformed:
      return describeMalformed(details);
    case SpecSettingsFailure.TooLarge:
      return describeTooLarge(details);
    case SpecSettingsFailure.TooDeep:
      return describeTooDeep(details);
  }
};

// Why: Stryker shows a person the message of the failure its runner's factory throws.
const findUnitSpecsForStryker = (findUnitSpecs: FindUnitSpecsUseCase): UnitSpecs => {
  try {
    return findUnitSpecs();
  } catch (error) {
    if (!(error instanceof SpecSettingsError)) {
      throw error;
    }

    throw new Error(describeSpecSettingsFailure(error.details), {
      cause: error,
    });
  }
};

// Why: a run that stops at its first failure tells no case apart,
// and `bun test` names no case to the code it runs, so each spec counts as one test,
// failed when the run failed, and reaches the mutants its cases reach.
const convertToDryRunResult = (run: SelectedSpecsRun, unitFolderPath: string): DryRunResult => {
  switch (run.status) {
    case SpecRunStatus.TimedOut:
      return {
        status: DryRunStatus.Timeout,
      };
    case SpecRunStatus.Failed:
      return {
        errorMessage: run.failureText,
        status: DryRunStatus.Error,
      };
    case SpecRunStatus.Passed:
      return {
        ...(run.coverage === undefined
          ? {}
          : {
              mutantCoverage: run.coverage,
            }),
        status: DryRunStatus.Complete,
        tests: run.specPaths.map(
          (specPath): TestResult => ({
            fileName: join(unitFolderPath, specPath),
            id: specPath,
            name: specPath,
            status: TestStatus.Success,
            timeSpentMs: 0,
          }),
        ),
      };
  }
};

const convertToMutantRunResult = (run: SelectedSpecsRun): MutantRunResult => {
  switch (run.status) {
    case SpecRunStatus.TimedOut:
      return {
        status: MutantRunStatus.Timeout,
      };
    case SpecRunStatus.Failed:
      return {
        failureMessage: run.failureText,
        killedBy: [
          ...run.specPaths,
        ],
        nrOfTests: run.specPaths.length,
        status: MutantRunStatus.Killed,
      };
    case SpecRunStatus.Passed:
      return {
        nrOfTests: run.specPaths.length,
        status: MutantRunStatus.Survived,
      };
  }
};

const createBunSpecsRunner = (dependencies: BunSpecsRunnerDependencies): TestRunner => {
  const unitSpecs = findUnitSpecsForStryker(dependencies.findUnitSpecs);
  const disposal = new AbortController();

  const createContext = (timeoutMs: number): CallContext => ({
    signal: disposal.signal,
    timeoutMs,
  });

  return {
    capabilities: (): TestRunnerCapabilities => ({
      reloadEnvironment: true,
    }),
    dispose: (): Promise<void> => {
      disposal.abort();

      return Promise.resolve();
    },
    dryRun: async (options: DryRunOptions): Promise<DryRunResult> =>
      convertToDryRunResult(
        await dependencies.runSpecs(
          {
            isCoverageRecorded: options.coverageAnalysis !== 'off',
            unitSpecs,
          },
          createContext(options.timeout),
        ),
        dependencies.unitFolderPath,
      ),
    mutantRun: async (options: MutantRunOptions): Promise<MutantRunResult> =>
      convertToMutantRunResult(
        await dependencies.runSpecs(
          {
            isCoverageRecorded: false,
            mutant: {
              ...(options.testFilter === undefined
                ? {}
                : {
                    coveringSpecPaths: options.testFilter.map(UnitRelativePath.create),
                  }),
              filePath: UnitRelativePath.create(
                relative(dependencies.unitFolderPath, options.sandboxFileName),
              ),
              ...(options.hitLimit === undefined
                ? {}
                : {
                    hitLimit: options.hitLimit,
                  }),
              id: options.activeMutant.id,
            },
            unitSpecs,
          },
          createContext(options.timeout),
        ),
      ),
  };
};

export { createBunSpecsRunner };
