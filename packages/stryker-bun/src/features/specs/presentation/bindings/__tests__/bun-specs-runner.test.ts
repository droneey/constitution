import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import type {
  DryRunOptions,
  DryRunResult,
  MutantRunResult,
  TestResult,
} from '@stryker-mutator/api/test-runner';
import { DryRunStatus, MutantRunStatus, TestStatus } from '@stryker-mutator/api/test-runner';

import { catchFailure } from '#/__tests__/failure.fixtures.ts';
import { createMutantRunOptions } from '#/__tests__/mutant-run-options.fixtures.ts';

import { SpecSettingsError, SpecSettingsFailure } from '../../../application/errors';
import type { CallContext } from '../../../application/types';
import type { SelectedSpecsRun } from '../../../application/use-cases/queries';
import { SpecRunStatus } from '../../../domain/spec-run/value-objects';
import { UnitRelativePath, UnitSpecs } from '../../../domain/unit-specs/value-objects';
import { createBunSpecsRunner } from '../bun-specs-runner.ts';

const goldenFilePath = join(import.meta.dir, 'bun-specs-runner.golden.txt');

const orderSpecPath = UnitRelativePath.create('src/__tests__/order.test.ts');
const shopSpecPath = UnitRelativePath.create('src/__tests__/shop.test.ts');

const unitSpecs = UnitSpecs.create({
  edges: new Map(),
  specPaths: [
    orderSpecPath,
    shopSpecPath,
  ],
});

const RUNS = {
  failed: {
    failureText: 'expected 3',
    specPaths: [
      orderSpecPath,
      shopSpecPath,
    ],
    status: SpecRunStatus.Failed,
  },
  passed: {
    specPaths: [
      orderSpecPath,
      shopSpecPath,
    ],
    status: SpecRunStatus.Passed,
  },
  recorded: {
    coverage: {
      perTest: {
        [orderSpecPath]: {
          '7': 2,
        },
      },
      static: {
        '1': 1,
      },
    },
    specPaths: [
      orderSpecPath,
    ],
    status: SpecRunStatus.Passed,
  },
  timedOut: {
    specPaths: [
      orderSpecPath,
    ],
    status: SpecRunStatus.TimedOut,
  },
} as const satisfies Readonly<Record<string, SelectedSpecsRun>>;

const createAnsweringRunner = (run: SelectedSpecsRun) => {
  const calls: {
    readonly context: CallContext;
    readonly input: unknown;
  }[] = [];

  return {
    calls,
    runner: createBunSpecsRunner({
      findUnitSpecs: () => unitSpecs,
      runSpecs: (input, context) => {
        calls.push({
          context,
          input,
        });

        return Promise.resolve(run);
      },
      unitFolderPath: '/work',
    }),
  };
};

const startRefusedRunner = (failure: Error) =>
  createBunSpecsRunner({
    findUnitSpecs: () => {
      throw failure;
    },
    runSpecs: () => Promise.resolve(RUNS.passed),
    unitFolderPath: '/work',
  });

const CONTEXT = {
  signal: expect.any(AbortSignal),
  timeoutMs: 1000,
} as const;

const createTest = (specPath: UnitRelativePath): TestResult => ({
  fileName: `/work/${specPath}`,
  id: specPath,
  name: specPath,
  status: TestStatus.Success,
  timeSpentMs: 0,
});

const dryRunCases: readonly {
  readonly condition: string;
  readonly coverageAnalysis: DryRunOptions['coverageAnalysis'];
  readonly dryRunResult: DryRunResult;
  readonly isCoverageRecorded: boolean;
  readonly run: SelectedSpecsRun;
}[] = [
  {
    condition: 'every spec passes',
    coverageAnalysis: 'off',
    dryRunResult: {
      status: DryRunStatus.Complete,
      tests: [
        createTest(orderSpecPath),
        createTest(shopSpecPath),
      ],
    },
    isCoverageRecorded: false,
    run: RUNS.passed,
  },
  {
    condition: 'a spec fails',
    coverageAnalysis: 'off',
    dryRunResult: {
      errorMessage: 'expected 3',
      status: DryRunStatus.Error,
    },
    isCoverageRecorded: false,
    run: RUNS.failed,
  },
  {
    condition: 'the specs outlast its time',
    coverageAnalysis: 'off',
    dryRunResult: {
      status: DryRunStatus.Timeout,
    },
    isCoverageRecorded: false,
    run: RUNS.timedOut,
  },
  {
    condition: 'Stryker asks for the coverage of each test',
    coverageAnalysis: 'perTest',
    dryRunResult: {
      mutantCoverage: RUNS.recorded.coverage,
      status: DryRunStatus.Complete,
      tests: [
        createTest(orderSpecPath),
      ],
    },
    isCoverageRecorded: true,
    run: RUNS.recorded,
  },
];

const mutantRunCases: readonly {
  readonly condition: string;
  readonly mutantRunResult: MutantRunResult;
  readonly run: SelectedSpecsRun;
}[] = [
  {
    condition: 'a spec that loads its file fails',
    mutantRunResult: {
      failureMessage: 'expected 3',
      killedBy: [
        orderSpecPath,
        shopSpecPath,
      ],
      nrOfTests: 2,
      status: MutantRunStatus.Killed,
    },
    run: RUNS.failed,
  },
  {
    condition: 'the specs that load its file pass',
    mutantRunResult: {
      nrOfTests: 2,
      status: MutantRunStatus.Survived,
    },
    run: RUNS.passed,
  },
  {
    condition: 'the specs outlast its time',
    mutantRunResult: {
      status: MutantRunStatus.Timeout,
    },
    run: RUNS.timedOut,
  },
];

describe('createBunSpecsRunner', () => {
  it('should ask Stryker for a new process for each run', () => {
    // Arrange
    const { runner } = createAnsweringRunner(RUNS.passed);

    // Act
    const capabilities = runner.capabilities();

    // Assert
    expect(capabilities).toStrictEqual({
      reloadEnvironment: true,
    });
  });

  it.each(dryRunCases)(
    'should run every spec in the dry run and report when $condition',
    async ({ coverageAnalysis, dryRunResult, isCoverageRecorded, run }) => {
      // Arrange
      const answering = createAnsweringRunner(run);

      // Act
      const dryRun = await answering.runner.dryRun({
        coverageAnalysis,
        disableBail: false,
        timeout: 1000,
      });

      // Assert
      expect({
        calls: answering.calls,
        dryRun,
      }).toStrictEqual({
        calls: [
          {
            context: CONTEXT,
            input: {
              isCoverageRecorded,
              unitSpecs,
            },
          },
        ],
        dryRun: dryRunResult,
      });
    },
  );

  it.each(mutantRunCases)(
    'should run the specs that load the mutant’s file with the mutant active and report when $condition',
    async ({ mutantRunResult, run }) => {
      // Arrange
      const answering = createAnsweringRunner(run);

      // Act
      const mutantRun = await answering.runner.mutantRun(createMutantRunOptions());

      // Assert
      expect({
        calls: answering.calls,
        mutantRun,
      }).toStrictEqual({
        calls: [
          {
            context: CONTEXT,
            input: {
              isCoverageRecorded: false,
              mutant: {
                filePath: UnitRelativePath.create('src/order.ts'),
                id: '7',
              },
              unitSpecs,
            },
          },
        ],
        mutantRun: mutantRunResult,
      });
    },
  );

  it('should run only the specs that reached the mutant in the dry run when Stryker names them', async () => {
    // Arrange
    const answering = createAnsweringRunner(RUNS.failed);

    // Act
    await answering.runner.mutantRun(
      createMutantRunOptions({
        hitLimit: 700,
        testFilter: [
          shopSpecPath,
        ],
      }),
    );

    // Assert
    expect(answering.calls).toStrictEqual([
      {
        context: CONTEXT,
        input: {
          isCoverageRecorded: false,
          mutant: {
            coveringSpecPaths: [
              shopSpecPath,
            ],
            filePath: UnitRelativePath.create('src/order.ts'),
            hitLimit: 700,
            id: '7',
          },
          unitSpecs,
        },
      },
    ]);
  });

  it('should call off the running specs when Stryker disposes of it', async () => {
    // Arrange
    const answering = createAnsweringRunner(RUNS.passed);

    await answering.runner.mutantRun(createMutantRunOptions());

    // Act
    await answering.runner.dispose?.();

    // Assert
    expect(answering.calls.map(({ context }) => context.signal.aborted)).toStrictEqual([
      true,
    ]);
  });

  it('should tell Stryker each failure of the settings of the specs by the message the golden file shows', async () => {
    // Arrange
    const failures = [
      new SpecSettingsError({
        code: SpecSettingsFailure.Missing,
        fileName: 'bunfig.mutation.toml',
      }),
      new SpecSettingsError({
        code: SpecSettingsFailure.Unparsable,
        fileName: 'bunfig.mutation.toml',
      }),
      new SpecSettingsError({
        code: SpecSettingsFailure.Malformed,
        fileName: 'bunfig.mutation.toml',
        problemPaths: [
          'test.pathIgnorePatterns.0',
          'test.root',
        ],
      }),
      new SpecSettingsError({
        code: SpecSettingsFailure.TooLarge,
        fileName: 'bunfig.mutation.toml',
        limitBytes: 1_048_576,
      }),
      new SpecSettingsError({
        code: SpecSettingsFailure.TooDeep,
        fileName: 'bunfig.mutation.toml',
        limitLevels: 16,
      }),
    ];

    // Act
    const caught = await Promise.all(
      failures.map((failure) =>
        catchFailure({
          call: () => startRefusedRunner(failure),
          kind: Error,
        }),
      ),
    );

    // Assert
    expect({
      causes: caught.map((error) => error?.cause),
      messages: caught.map((error) => `${error?.message}\n`).join(''),
    }).toStrictEqual({
      causes: failures,
      messages: await Bun.file(goldenFilePath).text(),
    });
  });

  it('should pass on a failure it does not recognise', async () => {
    // Arrange
    const defect = new RangeError('out of range');

    // Act
    const failure = await catchFailure({
      call: () => startRefusedRunner(defect),
      kind: RangeError,
    });

    // Assert
    expect(failure).toBe(defect);
  });
});
