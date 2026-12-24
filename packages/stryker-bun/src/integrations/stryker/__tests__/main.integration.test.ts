import { existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it, onTestFinished } from 'bun:test';

import { DryRunStatus, MutantRunStatus, TestStatus } from '@stryker-mutator/api/test-runner';

import { createMutantRunOptions } from '#/__tests__/mutant-run-options.fixtures.ts';
import { layFiles } from '#/__tests__/temp-folder.fixtures.ts';
import { deadPid } from '#/features/specs/infrastructure/bun-test/__tests__/bun-test-unit.fixtures.ts';

import { strykerPlugins } from '../main.ts';

const UNIT: Readonly<Record<string, string>> = {
  'bunfig.mutation.toml': '[test]\n',
  'src/__tests__/price.test.ts':
    "import { expect, test } from 'bun:test';\n\nimport { price } from '../price.ts';\n\ntest('should hold', () => {\n  expect(process.env['__STRYKER_ACTIVE_MUTANT__'] === '1' ? 0 : price).toBe(1);\n});\n",
  'src/price.ts': 'export const price = 1;\n',
} as const;

// Why: Stryker starts the program in the unit.
const enterUnit = (): string => {
  const startFolderPath = process.cwd();
  const unitFolderPath = layFiles(UNIT);

  process.chdir(unitFolderPath);
  onTestFinished(() => {
    process.chdir(startFolderPath);
  });

  return unitFolderPath;
};

describe('the Stryker entry', () => {
  it('should run the specs of the unit it is started in when Stryker builds its runner', async () => {
    // Arrange
    const unitFolderPath = enterUnit();
    const runner = strykerPlugins[0].factory();

    // Act
    const runs = {
      dryRun: await runner.dryRun({
        coverageAnalysis: 'perTest',
        disableBail: false,
        timeout: 30_000,
      }),
      mutantRun: await runner.mutantRun(
        createMutantRunOptions({
          filePath: join(unitFolderPath, 'src/price.ts'),
          mutantId: '1',
          testFilter: [
            'src/__tests__/price.test.ts',
          ],
          timeout: 30_000,
        }),
      ),
    };

    // Assert
    expect({
      dryRun: runs.dryRun,
      mutantRun: runs.mutantRun?.status,
    }).toStrictEqual({
      dryRun: {
        mutantCoverage: {
          perTest: expect.any(Object),
          static: expect.any(Object),
        },
        status: DryRunStatus.Complete,
        tests: [
          {
            fileName: join(unitFolderPath, 'src/__tests__/price.test.ts'),
            id: 'src/__tests__/price.test.ts',
            name: 'src/__tests__/price.test.ts',
            status: TestStatus.Success,
            timeSpentMs: 0,
          },
        ],
      },
      mutantRun: MutantRunStatus.Killed,
    });
  });

  it('should remove what a dead worker left when Stryker builds its runner', () => {
    // Arrange
    enterUnit();

    const abandonedPath = join(tmpdir(), `stryker-bun-run-${deadPid}-boot`);

    mkdirSync(abandonedPath);

    // Act
    strykerPlugins[0].factory();

    // Assert
    expect(existsSync(abandonedPath)).toBe(false);
  });
});
