import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { DryRunStatus, MutantRunStatus } from '@stryker-mutator/api/test-runner';

import { strykerPlugins } from '../main.ts';

const startFolderPath = process.cwd();
const unitFolderPath = realpathSync(mkdtempSync(join(tmpdir(), 'stryker-bun-boot-')));

const UNIT: Readonly<Record<string, string>> = {
  'bunfig.mutation.toml': '[test]\n',
  'src/__tests__/price.test.ts':
    "import { expect, test } from 'bun:test';\n\nimport { price } from '../price.ts';\n\ntest('should hold', () => {\n  expect(process.env['__STRYKER_ACTIVE_MUTANT__'] === '1' ? 0 : price).toBe(1);\n});\n",
  'src/price.ts': 'export const price = 1;\n',
} as const;

for (const [filePath, text] of Object.entries(UNIT)) {
  mkdirSync(dirname(join(unitFolderPath, filePath)), {
    recursive: true,
  });
  writeFileSync(join(unitFolderPath, filePath), text);
}

afterAll(() => {
  process.chdir(startFolderPath);
  rmSync(unitFolderPath, {
    force: true,
    recursive: true,
  });
});

describe('the Stryker entry', () => {
  it('should run the specs of the unit it is started in when Stryker builds its runner', async () => {
    // Arrange
    process.chdir(unitFolderPath);

    const runner = strykerPlugins[0]?.factory();

    // Act
    const runs = {
      dryRun: await runner?.dryRun({
        coverageAnalysis: 'off',
        disableBail: false,
        timeout: 30_000,
      }),
      mutantRun: await runner?.mutantRun({
        activeMutant: {
          fileName: join(unitFolderPath, 'src/price.ts'),
          id: '1',
          location: {
            end: {
              column: 1,
              line: 1,
            },
            start: {
              column: 0,
              line: 1,
            },
          },
          mutatorName: 'NumberLiteral',
          replacement: '0',
        },
        disableBail: false,
        mutantActivation: 'runtime',
        reloadEnvironment: true,
        sandboxFileName: join(unitFolderPath, 'src/price.ts'),
        timeout: 30_000,
      }),
    };

    // Assert
    expect({
      dryRun: runs.dryRun?.status,
      mutantRun: runs.mutantRun?.status,
    }).toStrictEqual({
      dryRun: DryRunStatus.Complete,
      mutantRun: MutantRunStatus.Killed,
    });
  });
});
