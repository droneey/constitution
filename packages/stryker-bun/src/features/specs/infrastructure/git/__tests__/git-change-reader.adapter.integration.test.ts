import { join } from 'node:path';

import { afterAll, describe, expect, it } from 'bun:test';

import { FileChangeKind } from '../../../application/contracts';
import {
  CHANGE_SCENARIO,
  runChangeReaderSuite,
} from '../../../application/contracts/__tests__/change-reader.suite.ts';
import { createGitChangeReaderAdapter } from '../git-change-reader.adapter.ts';
import {
  commitFiles,
  createRepository,
  createTempFolder,
  removeFolder,
  runGit,
  writeFiles,
} from './git-repository.fixtures.ts';

const createdFolderPaths: string[] = [];

const track = (folderPath: string): string => {
  createdFolderPaths.push(folderPath);

  return folderPath;
};

afterAll(() => {
  for (const folderPath of createdFolderPaths) {
    removeFolder(folderPath);
  }
});

const searchPath = process.env.PATH ?? '';
const emptyHomePath = track(createTempFolder('home'));

const setOriginMain = (folderPath: string, commitId: string): void => {
  runGit(folderPath, [
    'update-ref',
    'refs/remotes/origin/main',
    commitId,
  ]);
};

const startWork = (folderPath: string): void => {
  runGit(folderPath, [
    'switch',
    '--quiet',
    '--create',
    'work',
  ]);
};

const scenarioPath = track(createRepository('change-scenario'));

setOriginMain(scenarioPath, commitFiles(scenarioPath, CHANGE_SCENARIO.base));
startWork(scenarioPath);
commitFiles(scenarioPath, CHANGE_SCENARIO.committed);
runGit(scenarioPath, [
  'rm',
  '--quiet',
  ...CHANGE_SCENARIO.removed,
]);
writeFiles(scenarioPath, {
  ...CHANGE_SCENARIO.unstaged,
  ...CHANGE_SCENARIO.untracked,
});

runChangeReaderSuite({
  createReader: () =>
    createGitChangeReaderAdapter({
      homeFolderPath: emptyHomePath,
      searchPath,
      unitFolderPath: join(scenarioPath, 'unit'),
    }),
  implementationName: 'git',
});

const workOffLocalMainPath = track(createRepository('local-main'));

commitFiles(workOffLocalMainPath, {
  'src/base.ts': 'export const base = 1;\n',
});
startWork(workOffLocalMainPath);
commitFiles(workOffLocalMainPath, {
  'src/work.ts': 'export const work = 1;\n',
});

const remoteBehindPath = track(createRepository('remote-behind'));

setOriginMain(
  remoteBehindPath,
  commitFiles(remoteBehindPath, {
    'src/base.ts': 'export const base = 1;\n',
  }),
);
commitFiles(remoteBehindPath, {
  'src/local.ts': 'export const local = 1;\n',
});
startWork(remoteBehindPath);
commitFiles(remoteBehindPath, {
  'src/work.ts': 'export const work = 1;\n',
});

const onMainLinePath = track(createRepository('main-line'));

commitFiles(onMainLinePath, {
  'src/base.ts': 'export const base = 1;\n',
});
setOriginMain(
  onMainLinePath,
  commitFiles(onMainLinePath, {
    'src/last.ts': 'export const last = 1;\n',
  }),
);

const ignoringHomePath = track(createTempFolder('ignoring-home'));

writeFiles(ignoringHomePath, {
  '.gitconfig': `[core]\n\texcludesFile = ${join(ignoringHomePath, 'ignore')}\n`,
  ignore: '*.log\n',
});
writeFiles(workOffLocalMainPath, {
  'notes.log': 'noted\n',
});

const failingHomePath = track(createTempFolder('failing-home'));

writeFiles(failingHomePath, {
  '.gitconfig': `[diff]\n\torderFile = ${join(failingHomePath, 'missing')}\n`,
});

const oneCommitPath = track(createRepository('one-commit'));

commitFiles(oneCommitPath, {
  'src/base.ts': 'export const base = 1;\n',
});

const noMainLinePath = track(createRepository('no-main-line', 'trunk'));

commitFiles(noMainLinePath, {
  'src/base.ts': 'export const base = 1;\n',
});
startWork(noMainLinePath);
commitFiles(noMainLinePath, {
  'src/work.ts': 'export const work = 1;\n',
});

const outsidePath = track(createTempFolder('outside'));

describe('createGitChangeReaderAdapter', () => {
  it.each([
    {
      condition: 'the work left a main line no remote names',
      fileChanges: [
        {
          filePath: 'notes.log',
          kind: FileChangeKind.Added,
          lineNumbers: [],
        },
        {
          filePath: 'src/work.ts',
          kind: FileChangeKind.Added,
          lineNumbers: [],
        },
      ],
      homeFolderPath: emptyHomePath,
      unitFolderPath: workOffLocalMainPath,
    },
    {
      condition: "the person's settings of git ignore a file the work wrote",
      fileChanges: [
        {
          filePath: 'src/work.ts',
          kind: FileChangeKind.Added,
          lineNumbers: [],
        },
      ],
      homeFolderPath: ignoringHomePath,
      unitFolderPath: workOffLocalMainPath,
    },
    {
      condition: "the remote's main line stands behind the local one",
      fileChanges: [
        {
          filePath: 'src/local.ts',
          kind: FileChangeKind.Added,
          lineNumbers: [],
        },
        {
          filePath: 'src/work.ts',
          kind: FileChangeKind.Added,
          lineNumbers: [],
        },
      ],
      homeFolderPath: emptyHomePath,
      unitFolderPath: remoteBehindPath,
    },
    {
      condition: 'the work stands on the main line',
      fileChanges: [
        {
          filePath: 'src/last.ts',
          kind: FileChangeKind.Added,
          lineNumbers: [],
        },
      ],
      homeFolderPath: emptyHomePath,
      unitFolderPath: onMainLinePath,
    },
  ])(
    'should list the files changed since the work left the main line when $condition',
    ({ fileChanges, homeFolderPath, unitFolderPath }) => {
      // Arrange
      const reader = createGitChangeReaderAdapter({
        homeFolderPath,
        searchPath,
        unitFolderPath,
      });

      // Act
      const found = reader.readFileChanges();

      // Assert
      expect(found).toStrictEqual(fileChanges);
    },
  );

  it.each([
    {
      condition: 'the main line holds only the commit the work stands on',
      homeFolderPath: emptyHomePath,
      searchPath,
      unitFolderPath: oneCommitPath,
    },
    {
      condition: 'the repository has no main line',
      homeFolderPath: emptyHomePath,
      searchPath,
      unitFolderPath: noMainLinePath,
    },
    {
      condition: 'the unit lies in no repository',
      homeFolderPath: emptyHomePath,
      searchPath,
      unitFolderPath: outsidePath,
    },
    {
      condition: 'git is in none of the folders searched',
      homeFolderPath: emptyHomePath,
      searchPath: outsidePath,
      unitFolderPath: scenarioPath,
    },
    {
      condition: "the person's settings of git fail its diff",
      homeFolderPath: failingHomePath,
      searchPath,
      unitFolderPath: scenarioPath,
    },
  ])('should name no change when $condition', (options) => {
    // Arrange
    const reader = createGitChangeReaderAdapter(options);

    // Act
    const found = reader.readFileChanges();

    // Assert
    expect(found).toBeUndefined();
  });
});
