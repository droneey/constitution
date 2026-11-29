import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

/** The environment git runs with in a case. */
const gitEnv: Readonly<Record<string, string>> = Object.fromEntries(
  [
    'HOME',
    'PATH',
  ].map((name) => [
    name,
    process.env[name] ?? '',
  ]),
);

/** What a temp folder is laid with: files by path, links by path to their target, and whether git owns it. */
interface FolderStart {
  readonly files: Readonly<Record<string, string>>;
  readonly isRepository?: boolean;
  readonly links?: Readonly<Record<string, string>>;
}

/** Lays a new temp folder with its files and links, under `git init` when it is a repository. */
const layFolder = ({ files, isRepository = false, links = {} }: FolderStart): string => {
  const folder = mkdtempSync(join(tmpdir(), 'cli-adapter-'));

  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, path)), {
      recursive: true,
    });
    writeFileSync(join(folder, path), text);
  }

  for (const [path, target] of Object.entries(links)) {
    symlinkSync(target, join(folder, path));
  }

  if (isRepository) {
    spawnSync(
      'git',
      [
        '-C',
        folder,
        'init',
        '-q',
      ],
      {
        env: gitEnv,
      },
    );
  }

  return folder;
};

/** Reads a file of a temp folder; none when it is absent. */
const readFolderText = (folder: string, path: string): string | undefined => {
  try {
    return readFileSync(join(folder, path), 'utf8');
  } catch {
    return undefined;
  }
};

export { gitEnv, layFolder, readFolderText };
