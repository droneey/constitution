import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { onTestFinished } from 'bun:test';

import { ProjectFolder } from '#/features/presets/domain/shared/value-objects';

const gitEnvironment: Readonly<Record<string, string>> = Object.fromEntries(
  [
    'HOME',
    'PATH',
  ].map((name) => [
    name,
    process.env[name] ?? '',
  ]),
);

interface FolderStart {
  readonly committed?: Readonly<Record<string, string>>;
  readonly files: Readonly<Record<string, string>>;
  readonly isRepository?: boolean;
  readonly links?: Readonly<Record<string, string>>;
}

// Why: a case may shut a folder to its owner to make a read fail,
// so every folder is opened before it goes.
const openFolders = (folder: string): void => {
  chmodSync(folder, 0o700);

  for (const entry of readdirSync(folder, {
    withFileTypes: true,
  })) {
    if (entry.isDirectory()) {
      openFolders(join(folder, entry.name));
    }
  }
};

// Why: a run stopped by `--bail` skips afterAll and still calls onTestFinished.
const layTempFolder = (): string => {
  const folder = mkdtempSync(join(tmpdir(), 'cli-'));

  onTestFinished(() => {
    openFolders(folder);
    rmSync(folder, {
      recursive: true,
    });
  });

  return folder;
};

const writeFiles = (folder: string, files: Readonly<Record<string, string>>): void => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), {
      recursive: true,
    });
    writeFileSync(join(folder, path), text, 'utf8');
  }
};

const runGit = (folder: string, gitArguments: readonly string[]): void => {
  spawnSync(
    'git',
    [
      '-C',
      folder,
      '-c',
      'user.name=cli',
      '-c',
      'user.email=cli@example.invalid',
      '-c',
      'commit.gpgsign=false',
      '-c',
      'core.hooksPath=/dev/null',
      ...gitArguments,
    ],
    {
      env: gitEnvironment,
    },
  );
};

const layFolder = ({
  committed = {},
  files,
  isRepository = false,
  links = {},
}: FolderStart): ProjectFolder => {
  const folder = ProjectFolder.require(layTempFolder());

  writeFiles(folder, committed);

  if (isRepository) {
    runGit(folder, [
      'init',
      '-q',
    ]);
  }

  if (Object.keys(committed).length > 0) {
    runGit(folder, [
      'add',
      '-A',
    ]);
    runGit(folder, [
      'commit',
      '-q',
      '-m',
      'start',
    ]);
  }

  writeFiles(folder, files);

  for (const [path, target] of Object.entries(links)) {
    symlinkSync(target, join(folder, path));
  }

  return folder;
};

const readFolderText = (folder: string, path: string): string | undefined => {
  try {
    return readFileSync(join(folder, path), 'utf8');
  } catch {
    return undefined;
  }
};

export { gitEnvironment, layFolder, layTempFolder, readFolderText };
