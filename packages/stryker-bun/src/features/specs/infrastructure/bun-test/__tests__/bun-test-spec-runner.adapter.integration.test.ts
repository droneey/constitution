import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { catchFailure } from '#/__tests__/failure.fixtures.ts';
import { layTempFolder } from '#/__tests__/temp-folder.fixtures.ts';

import {
  runSpecRunnerSuite,
  SPEC_SCENARIO,
} from '../../../application/contracts/__tests__/spec-runner.suite.ts';
import { DefectError } from '../../../application/errors';
import { SpecRunStatus } from '../../../domain/spec-run/value-objects';
import { UnitRelativePath } from '../../../domain/unit-specs/value-objects';
import { createBunTestSpecRunnerAdapter } from '../bun-test-spec-runner.adapter.ts';
import { COVERAGE_FILE_NAME } from '../coverage-file.constants.ts';
import type { Files } from './bun-test-unit.fixtures.ts';
import {
  COVERED_UNIT,
  crashWorkerDuringRun,
  EMPTYING_UNIT,
  emptyingSpecPath,
  LITTERING_UNIT,
  layUnit,
  litteringSpecPath,
  RUNAWAY_UNIT,
  runawaySpecPath,
  selectUnitCoverage,
  stuckLitteringSpecPath,
  UNIT,
} from './bun-test-unit.fixtures.ts';

const CONTEXT = {
  signal: new AbortController().signal,
  timeoutMs: 30_000,
} as const;

const createRunnerIn = (files: Files) => {
  const tempFolderPath = layTempFolder();
  const unitFolderPath = layUnit(files);

  return {
    runner: createBunTestSpecRunnerAdapter({
      environment: Object.fromEntries([
        [
          'PATH',
          process.env.PATH,
        ],
      ]),
      tempFolderPath,
      unitFolderPath,
    }),
    tempFolderPath,
    unitFolderPath,
  };
};

runSpecRunnerSuite({
  createRunner: () => createRunnerIn(UNIT).runner,
  implementationName: 'bun test',
});

describe('createBunTestSpecRunnerAdapter', () => {
  it('should make the named mutant active in the specs', async () => {
    // Arrange
    const { runner } = createRunnerIn(UNIT);

    // Act
    const run = await runner.runSpecs(
      {
        activeMutantId: '1',
        isCoverageRecorded: false,
        specPaths: [
          SPEC_SCENARIO.failingPath,
        ],
      },
      CONTEXT,
    );

    // Assert
    expect(run.status).toBe(SpecRunStatus.Passed);
  });

  it('should run no spec past the first failure', async () => {
    // Arrange
    const { runner, unitFolderPath } = createRunnerIn({
      ...UNIT,
      'src/__tests__/later.test.ts':
        "import { writeFileSync } from 'node:fs';\nimport { test } from 'bun:test';\n\ntest('should hold', () => {\n  writeFileSync('ran', '');\n});\n",
    });

    // Act
    await runner.runSpecs(
      {
        isCoverageRecorded: false,
        specPaths: [
          SPEC_SCENARIO.failingPath,
          UnitRelativePath.create('src/__tests__/later.test.ts'),
        ],
      },
      CONTEXT,
    );

    // Assert
    expect(existsSync(join(unitFolderPath, 'ran'))).toBe(false);
  });

  it('should count each hit under the spec whose case made it, or as static while the files load, when it records the coverage', async () => {
    // Arrange
    const { runner, unitFolderPath } = createRunnerIn(COVERED_UNIT);

    // Act
    const run = await runner.runSpecs(
      {
        isCoverageRecorded: true,
        specPaths: [
          UnitRelativePath.create('src/__tests__/price.test.ts'),
          UnitRelativePath.create('src/__tests__/idle.test.ts'),
        ],
      },
      CONTEXT,
    );

    // Assert
    expect({
      coverage: selectUnitCoverage(run),
      isCoverageFileLeft: existsSync(join(unitFolderPath, COVERAGE_FILE_NAME)),
      status: run.status,
    }).toStrictEqual({
      coverage: {
        perTest: {
          'src/__tests__/price.test.ts': {
            'price-call': 1,
          },
        },
        static: {
          'price-load': 1,
        },
      },
      isCoverageFileLeft: false,
      status: SpecRunStatus.Passed,
    });
  });

  it('should record no coverage when it is not asked to', async () => {
    // Arrange
    const { runner, unitFolderPath } = createRunnerIn(COVERED_UNIT);

    // Act
    const run = await runner.runSpecs(
      {
        isCoverageRecorded: false,
        specPaths: [
          UnitRelativePath.create('src/__tests__/price.test.ts'),
        ],
      },
      CONTEXT,
    );

    // Assert
    expect({
      isCoverageFileLeft: existsSync(join(unitFolderPath, COVERAGE_FILE_NAME)),
      run,
    }).toStrictEqual({
      isCoverageFileLeft: false,
      run: {
        status: SpecRunStatus.Passed,
      },
    });
  });

  it('should fail with a defect of its own when the coverage the specs leave is not Stryker’s', async () => {
    // Arrange
    const { runner } = createRunnerIn({
      ...COVERED_UNIT,
      'src/__tests__/spoil.test.ts':
        "import { test } from 'bun:test';\n\ntest('should hold', () => {\n  globalThis.__stryker__.mutantCoverage = { perTest: {}, static: { '1': 'many' } };\n});\n",
    });

    // Act
    const failure = await catchFailure({
      call: () =>
        runner.runSpecs(
          {
            isCoverageRecorded: true,
            specPaths: [
              UnitRelativePath.create('src/__tests__/spoil.test.ts'),
            ],
          },
          CONTEXT,
        ),
      kind: DefectError,
    });

    // Assert
    expect(failure?.cause).toBeInstanceOf(Error);
  });

  it.each([
    {
      condition: 'the active mutant runs past its hit limit',
      specs: {
        activeMutantId: '1',
        hitLimit: 10,
        isCoverageRecorded: false,
        specPaths: [
          runawaySpecPath,
        ],
      },
      status: SpecRunStatus.TimedOut,
    },
    {
      condition: 'the run has no hit limit',
      specs: {
        activeMutantId: '1',
        isCoverageRecorded: false,
        specPaths: [
          runawaySpecPath,
        ],
      },
      status: SpecRunStatus.Passed,
    },
  ])('should end the run as timed out at once only when $condition', async ({ specs, status }) => {
    // Arrange
    const { runner } = createRunnerIn(RUNAWAY_UNIT);

    // Act
    const run = await runner.runSpecs(specs, CONTEXT);

    // Assert
    expect(run.status).toBe(status);
  });

  it.each([
    {
      condition: 'a spec fails before it removes them',
      specPath: litteringSpecPath,
      status: SpecRunStatus.Failed,
      timeoutMs: 30_000,
    },
    {
      condition: 'the run is timed out',
      specPath: stuckLitteringSpecPath,
      status: SpecRunStatus.TimedOut,
      timeoutMs: 1000,
    },
  ])(
    'should leave no temporary folder of the specs, a shut one included, when $condition',
    async ({ specPath, status, timeoutMs }) => {
      // Arrange
      const { runner, tempFolderPath, unitFolderPath } = createRunnerIn(LITTERING_UNIT);

      // Act
      const run = await runner.runSpecs(
        {
          isCoverageRecorded: false,
          specPaths: [
            specPath,
          ],
        },
        {
          ...CONTEXT,
          timeoutMs,
        },
      );

      // Assert
      expect({
        areFoldersMade: existsSync(join(unitFolderPath, 'littered')),
        leftNames: readdirSync(tempFolderPath),
        status: run.status,
      }).toStrictEqual({
        areFoldersMade: true,
        leftNames: [],
        status,
      });
    },
  );

  it('should give the verdict of the specs when their temporary folder cannot be removed', async () => {
    // Arrange
    const { runner } = createRunnerIn(EMPTYING_UNIT);

    // Act
    const run = await runner.runSpecs(
      {
        isCoverageRecorded: false,
        specPaths: [
          emptyingSpecPath,
        ],
      },
      CONTEXT,
    );

    // Assert
    expect(run.status).toBe(SpecRunStatus.Passed);
  });

  it('should fail with a defect of its own when bun cannot start in the unit', async () => {
    // Arrange
    const runner = createBunTestSpecRunnerAdapter({
      environment: {},
      tempFolderPath: layTempFolder(),
      unitFolderPath: join(layTempFolder(), 'gone'),
    });

    // Act
    const failure = await catchFailure({
      call: () =>
        runner.runSpecs(
          {
            isCoverageRecorded: false,
            specPaths: [
              SPEC_SCENARIO.passingPath,
            ],
          },
          CONTEXT,
        ),
      kind: DefectError,
    });

    // Assert
    expect(failure?.cause).toBeInstanceOf(Error);
  });

  it('should end the run when the worker that started it crashes', async () => {
    // Act
    const crash = await crashWorkerDuringRun();

    // Assert
    expect(crash).toStrictEqual({
      isRunLeftBehind: false,
    });
  });
});
