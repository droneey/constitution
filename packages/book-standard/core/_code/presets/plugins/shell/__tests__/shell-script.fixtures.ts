import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export interface Fakes {
  readonly bin: string;
  readonly log: string;
}

export interface ScriptOptions {
  readonly cwd?: string;
  readonly env?: readonly (readonly [
    string,
    string,
  ])[];
  readonly fakes?: Fakes;
  readonly stdin?: string;
}

export interface ScriptRun {
  readonly status: number | null;
  readonly stderr: string;
  readonly stdout: string;
}

const laid: string[] = [];

// Why: the user's own git configuration (excludes, hooks, signing)
// must not change what a spec sees.
const isolatedGit = Object.fromEntries([
  [
    'GIT_CONFIG_GLOBAL',
    '/dev/null',
  ],
  [
    'GIT_CONFIG_NOSYSTEM',
    '1',
  ],
]);

// Why: one call a line, its arguments told apart by a character no argument holds.
const argumentSeparator = '\u001f';

function layFolder(files: Readonly<Record<string, string>> = {}): string {
  const folder = realpathSync(mkdtempSync(path.join(tmpdir(), 'shell-script-')));

  laid.push(folder);

  for (const [name, text] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(folder, name)), {
      recursive: true,
    });
    writeFileSync(path.join(folder, name), text, 'utf8');
  }

  return folder;
}

function removeLaidFolders(): void {
  for (const folder of laid.splice(0)) {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
}

function git(folder: string, ...args: readonly string[]): void {
  const done = Bun.spawnSync(
    [
      'git',
      ...args,
    ],
    {
      cwd: folder,
      env: {
        ...process.env,
        ...isolatedGit,
      },
    },
  );

  if (done.exitCode !== 0) {
    throw new Error(`git ${args.join(' ')}: ${done.stderr.toString()}`);
  }
}

// Why: a file left out of `tracked` stays untracked, and so shows what git does with it.
function layRepo(files: Readonly<Record<string, string>>, tracked: readonly string[]): string {
  const folder = layFolder(files);

  git(folder, 'init', '--quiet');
  git(folder, 'config', 'user.name', 'Spec');
  git(folder, 'config', 'user.email', 'spec@example.test');
  git(folder, 'config', 'commit.gpgsign', 'false');
  git(folder, 'add', '--force', '--', ...tracked);
  git(folder, 'commit', '--quiet', '--allow-empty', '--message', 'Lay the fixture');

  return folder;
}

// Why: each fake records its arguments, one call a line, and then runs the body a spec gives it,
// which may read `LOG` to keep what else it needs to show.
function layFakes(bodies: Readonly<Record<string, string>>): Fakes {
  const bin = layFolder();
  const log = layFolder();

  for (const [name, body] of Object.entries(bodies)) {
    writeFileSync(
      path.join(bin, name),
      [
        '#!/usr/bin/env bash',
        `LOG='${log}'`,
        `(IFS=$'\\x1f'; printf '%s\\n' "$*") >> "$LOG/${name}.calls"`,
        body,
        '',
      ].join('\n'),
      {
        mode: 0o755,
      },
    );
  }

  return {
    bin,
    log,
  };
}

function callsOf(fakes: Fakes, name: string): string[][] {
  const file = path.join(fakes.log, `${name}.calls`);

  if (!existsSync(file)) {
    return [];
  }

  return readFileSync(file, 'utf8')
    .split('\n')
    .slice(0, -1)
    .map((line) => (line === '' ? [] : line.split(argumentSeparator)));
}

function argumentsOf(fakes: Fakes, name: string): string[] {
  return callsOf(fakes, name).flat().sort();
}

function stdinOf(fakes: Fakes, name: string): string {
  const file = path.join(fakes.log, `${name}.stdin`);

  return existsSync(file) ? readFileSync(file, 'utf8') : '';
}

function searchedFirst(fakes: Fakes | undefined): [
  string,
  string,
][] {
  return fakes
    ? [
        [
          'PATH',
          `${fakes.bin}:${process.env.PATH}`,
        ],
      ]
    : [];
}

function runScript(
  script: string,
  args: readonly string[],
  options: ScriptOptions = {},
): ScriptRun {
  const done = Bun.spawnSync(
    [
      'bash',
      script,
      ...args,
    ],
    {
      cwd: options.cwd ?? process.cwd(),
      env: {
        ...process.env,
        ...isolatedGit,
        ...Object.fromEntries(searchedFirst(options.fakes)),
        ...Object.fromEntries(options.env ?? []),
      },
      stdin: Buffer.from(options.stdin ?? ''),
    },
  );

  return {
    status: done.exitCode,
    stderr: done.stderr.toString(),
    stdout: done.stdout.toString(),
  };
}

export {
  argumentsOf,
  callsOf,
  layFakes,
  layFolder,
  layRepo,
  removeLaidFolders,
  runScript,
  stdinOf,
};
