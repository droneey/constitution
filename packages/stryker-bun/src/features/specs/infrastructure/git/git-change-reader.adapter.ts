import { relative } from 'node:path/posix';

import type { ChangeReaderPort, FileChange } from '../../application/contracts';
import { FileChangeKind } from '../../application/contracts';
import { readTouchedLines } from './touched-lines.utils.ts';

interface GitChangeReaderOptions {
  // Why: git reads the person's own settings from their home, such as the files they ignore.
  readonly homeFolderPath: string | undefined;
  // Why: the folders searched for git, as the variable PATH lists them.
  readonly searchPath: string;
  readonly unitFolderPath: string;
}

type RunGit = (args: readonly string[]) => string | undefined;

const HOME_VARIABLE = 'HOME';

const SEARCH_PATH_VARIABLE = 'PATH';

const MAIN_LINE_NAMES = [
  'origin/main',
  'main',
] as const;

const kindsByStatus: ReadonlyMap<string | undefined, FileChangeKind> = new Map([
  [
    'A',
    FileChangeKind.Added,
  ],
  [
    'D',
    FileChangeKind.Deleted,
  ],
]);

// Why: the options a person's settings of git could change are named, so its output keeps the form
// the reader parses.
const DIFF_ARGS = [
  '-c',
  'core.quotePath=false',
  'diff',
  '--no-color',
  '--no-ext-diff',
  '--no-textconv',
  '--no-renames',
] as const;

const createRunGit =
  (gitPath: string, options: GitChangeReaderOptions): RunGit =>
  (args) => {
    const finished = Bun.spawnSync(
      [
        gitPath,
        ...args,
      ],
      {
        cwd: options.unitFolderPath,
        env: {
          [HOME_VARIABLE]: options.homeFolderPath,
        },
        stderr: 'ignore',
      },
    );

    return finished.exitCode === 0 ? finished.stdout.toString() : undefined;
  };

// Why: a change is measured from where its work left the main line; on the main line itself, that
// is where it stands, so its last commit is measured from its first parent.
const findBase = (runGit: RunGit): string | undefined => {
  const headId = runGit([
    'rev-parse',
    'HEAD',
  ]);
  const baseId = MAIN_LINE_NAMES.reduce<string | undefined>(
    (found, name) =>
      found ??
      runGit([
        'merge-base',
        'HEAD',
        name,
      ]),
    undefined,
  );

  if (baseId !== headId) {
    return baseId?.trim();
  }

  return runGit([
    'rev-parse',
    '--verify',
    'HEAD^1',
  ])?.trim();
};

const listNulSeparated = (text: string): readonly string[] =>
  text.split('\0').filter((part) => part !== '');

interface GitTexts {
  readonly patchText: string;
  readonly statusText: string;
  readonly unitPrefix: string;
  readonly untrackedText: string;
}

// Why: one failed command of git leaves the change unknown.
const readOnward = <TValue>(
  text: string | undefined,
  read: (text: string) => TValue | undefined,
): TValue | undefined => (text === undefined ? undefined : read(text));

const listFileChanges = (texts: GitTexts): readonly FileChange[] => {
  const touchedLines = readTouchedLines(texts.patchText);
  const statusParts = listNulSeparated(texts.statusText);

  return [
    ...statusParts
      .filter((_, index) => index % 2 === 1)
      .map((rootPath, index): FileChange => {
        const filePath = relative(texts.unitPrefix.trim(), rootPath);
        const kind = kindsByStatus.get(statusParts[index * 2]) ?? FileChangeKind.Modified;

        return {
          filePath,
          kind,
          lineNumbers: kind === FileChangeKind.Modified ? (touchedLines.get(filePath) ?? []) : [],
        };
      }),
    ...listNulSeparated(texts.untrackedText).map(
      (filePath): FileChange => ({
        filePath,
        kind: FileChangeKind.Added,
        lineNumbers: [],
      }),
    ),
  ].toSorted((left, right) => left.filePath.localeCompare(right.filePath));
};

const readFileChanges = (runGit: RunGit): readonly FileChange[] | undefined =>
  readOnward(findBase(runGit), (baseId) =>
    readOnward(
      runGit([
        'rev-parse',
        '--show-prefix',
      ]),
      (unitPrefix) =>
        readOnward(
          runGit([
            ...DIFF_ARGS,
            '--no-relative',
            '--name-status',
            '-z',
            baseId,
          ]),
          (statusText) =>
            readOnward(
              runGit([
                ...DIFF_ARGS,
                '--relative',
                '--src-prefix=a/',
                '--dst-prefix=b/',
                '--unified=0',
                baseId,
              ]),
              (patchText) =>
                readOnward(
                  runGit([
                    'ls-files',
                    '--others',
                    '--exclude-standard',
                    '-z',
                  ]),
                  (untrackedText) =>
                    listFileChanges({
                      patchText,
                      statusText,
                      unitPrefix,
                      untrackedText,
                    }),
                ),
            ),
        ),
    ),
  );

// Why: a git that is missing, or that fails, names no change, as a repository with no base does.
const createGitChangeReaderAdapter = (options: GitChangeReaderOptions): ChangeReaderPort => ({
  readFileChanges: () => {
    const gitPath = Bun.which('git', {
      [SEARCH_PATH_VARIABLE]: options.searchPath,
    });

    return gitPath === null ? undefined : readFileChanges(createRunGit(gitPath, options));
  },
});

export { createGitChangeReaderAdapter };
