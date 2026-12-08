import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

// Why: the person's own settings of git, such as signing each commit, stay out of the repositories
// the specs build.
const gitVariables: Readonly<Record<string, string | undefined>> = Object.fromEntries([
  [
    'GIT_AUTHOR_EMAIL',
    'spec@example.com',
  ],
  [
    'GIT_AUTHOR_NAME',
    'Spec',
  ],
  [
    'GIT_COMMITTER_EMAIL',
    'spec@example.com',
  ],
  [
    'GIT_COMMITTER_NAME',
    'Spec',
  ],
  [
    'GIT_CONFIG_GLOBAL',
    '/dev/null',
  ],
  [
    'GIT_CONFIG_NOSYSTEM',
    '1',
  ],
  [
    'PATH',
    process.env.PATH,
  ],
]);

const createTempFolder = (name: string): string =>
  realpathSync(mkdtempSync(join(tmpdir(), `stryker-bun-${name}-`)));

const removeFolder = (folderPath: string): void => {
  rmSync(folderPath, {
    force: true,
    recursive: true,
  });
};

const runGit = (folderPath: string, args: readonly string[]): string => {
  const finished = Bun.spawnSync(
    [
      'git',
      ...args,
    ],
    {
      cwd: folderPath,
      env: gitVariables,
      stderr: 'pipe',
    },
  );

  if (finished.exitCode !== 0) {
    throw new Error(finished.stderr.toString());
  }

  return finished.stdout.toString().trim();
};

const writeFiles = (folderPath: string, files: Readonly<Record<string, string>>): void => {
  for (const [filePath, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folderPath, filePath)), {
      recursive: true,
    });
    writeFileSync(join(folderPath, filePath), text);
  }
};

const commitFiles = (folderPath: string, files: Readonly<Record<string, string>>): string => {
  writeFiles(folderPath, files);
  runGit(folderPath, [
    'add',
    '--all',
  ]);
  runGit(folderPath, [
    'commit',
    '--quiet',
    '--allow-empty',
    '--message=change',
  ]);

  return runGit(folderPath, [
    'rev-parse',
    'HEAD',
  ]);
};

const createRepository = (name: string, branchName = 'main'): string => {
  const folderPath = createTempFolder(name);

  runGit(folderPath, [
    'init',
    '--quiet',
    `--initial-branch=${branchName}`,
  ]);

  return folderPath;
};

export { commitFiles, createRepository, createTempFolder, removeFolder, runGit, writeFiles };
