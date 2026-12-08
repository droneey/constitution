import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { DryRunStatus, MutantRunStatus, TestStatus } from '@stryker-mutator/api/test-runner';

import {
  commitFiles,
  createRepository,
  removeFolder,
  runGit,
  writeFiles,
} from '#/features/specs/infrastructure/git/__tests__/git-repository.fixtures.ts';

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

const repositoryPath = createRepository('stryker-entry');

runGit(repositoryPath, [
  'update-ref',
  'refs/remotes/origin/main',
  commitFiles(repositoryPath, UNIT),
]);
runGit(repositoryPath, [
  'switch',
  '--quiet',
  '--create',
  'work',
]);
commitFiles(repositoryPath, {
  'README.md': 'The unit.\n',
});
writeFiles(repositoryPath, {
  'src/price.ts': 'export const price = 1;\nexport const discount = 0;\n',
});

afterAll(() => {
  process.chdir(startFolderPath);
  rmSync(unitFolderPath, {
    force: true,
    recursive: true,
  });
  removeFolder(repositoryPath);
});

// Why: the shape of Babel's path of a node, as Stryker hands it to an ignorer.
const createNodePath = (line: number) => ({
  hub: {
    file: {
      opts: {
        filename: join(repositoryPath, 'src/price.ts'),
      },
    },
  },
  node: {
    loc: {
      end: {
        line,
      },
      start: {
        line,
      },
    },
  },
});

describe('the Stryker entry', () => {
  it('should run the specs of the unit it is started in when Stryker builds its runner', async () => {
    // Arrange
    process.chdir(unitFolderPath);

    const runner = strykerPlugins[0]?.factory();

    // Act
    const runs = {
      dryRun: await runner?.dryRun({
        coverageAnalysis: 'perTest',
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
        testFilter: [
          'src/__tests__/price.test.ts',
        ],
        timeout: 30_000,
      }),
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
});

describe('the Stryker entry of the ignorer', () => {
  it('should leave out only the nodes the change does not touch when Stryker builds its ignorer in a unit', () => {
    // Arrange
    process.chdir(repositoryPath);

    const ignorer = strykerPlugins[1].factory({
      [join(repositoryPath, 'src/price.ts')]: {
        mutate: true,
      },
    });

    // Act
    const reasons = [
      createNodePath(1),
      createNodePath(2),
    ].map((path) => ignorer.shouldIgnore(path));

    // Assert
    expect(reasons).toStrictEqual([
      expect.any(String),
      undefined,
    ]);
  });
});
