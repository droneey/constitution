import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'bun:test';

import { catchFailure } from '#/__tests__/failure.fixtures.ts';
import { layFiles, layTempFolder } from '#/__tests__/temp-folder.fixtures.ts';

import {
  createCallContext,
  createSpecsToRun,
} from '../../../application/contracts/__tests__/spec-runner.fixtures.ts';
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
  deadPid,
  emptyingSpecPath,
  litteringSpecPath,
  MISBEHAVING_UNIT,
  runawaySpecPath,
  selectUnitCoverage,
  stuckLitteringSpecPath,
  UNIT,
} from './bun-test-unit.fixtures.ts';

const pricePath = UnitRelativePath.create('src/__tests__/price.test.ts');

const createRunnerIn = (files: Files) => {
  const tempFolderPath = layTempFolder();
  const unitFolderPath = layFiles(files);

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
  it('should remove the run folder a dead worker left before it runs anything', () => {
    // Arrange
    const tempFolderPath = layFiles({
      [`stryker-bun-run-${deadPid}-a/file`]: '',
    });

    // Act
    createBunTestSpecRunnerAdapter({
      environment: {},
      tempFolderPath,
      unitFolderPath: tempFolderPath,
    });

    // Assert
    expect(readdirSync(tempFolderPath)).toStrictEqual([]);
  });

  it('should make the named mutant active in the specs', async () => {
    // Arrange
    const { runner } = createRunnerIn(UNIT);

    // Act
    const run = await runner.runSpecs(
      createSpecsToRun(SPEC_SCENARIO.failingPath, {
        activeMutantId: '1',
      }),
      createCallContext(),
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
      createSpecsToRun(SPEC_SCENARIO.failingPath, {
        specPaths: [
          SPEC_SCENARIO.failingPath,
          UnitRelativePath.create('src/__tests__/later.test.ts'),
        ],
      }),
      createCallContext(),
    );

    // Assert
    expect(existsSync(join(unitFolderPath, 'ran'))).toBe(false);
  });

  it('should count each hit under the spec whose case made it, or as static while the files load, when it records the coverage', async () => {
    // Arrange
    const { runner, unitFolderPath } = createRunnerIn(COVERED_UNIT);

    // Act
    const run = await runner.runSpecs(
      createSpecsToRun(pricePath, {
        isCoverageRecorded: true,
        specPaths: [
          pricePath,
          UnitRelativePath.create('src/__tests__/idle.test.ts'),
        ],
      }),
      createCallContext(),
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
    const run = await runner.runSpecs(createSpecsToRun(pricePath), createCallContext());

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
          createSpecsToRun(UnitRelativePath.create('src/__tests__/spoil.test.ts'), {
            isCoverageRecorded: true,
          }),
          createCallContext(),
        ),
      kind: DefectError,
    });

    // Assert
    expect(failure?.cause).toBeInstanceOf(Error);
  });

  it.each([
    {
      condition: 'the active mutant runs past its hit limit',
      limits: {
        hitLimit: 10,
      },
      status: SpecRunStatus.TimedOut,
    },
    {
      condition: 'the run has no hit limit',
      limits: {},
      status: SpecRunStatus.Passed,
    },
  ])('should end the run as timed out at once only when $condition', async ({ limits, status }) => {
    // Arrange
    const { runner } = createRunnerIn(MISBEHAVING_UNIT);

    // Act
    const run = await runner.runSpecs(
      createSpecsToRun(runawaySpecPath, {
        activeMutantId: '1',
        ...limits,
      }),
      createCallContext(),
    );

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
      const { runner, tempFolderPath, unitFolderPath } = createRunnerIn(MISBEHAVING_UNIT);

      // Act
      const run = await runner.runSpecs(createSpecsToRun(specPath), createCallContext(timeoutMs));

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
    const { runner } = createRunnerIn(MISBEHAVING_UNIT);

    // Act
    const run = await runner.runSpecs(createSpecsToRun(emptyingSpecPath), createCallContext());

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
      call: () => runner.runSpecs(createSpecsToRun(SPEC_SCENARIO.passingPath), createCallContext()),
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
