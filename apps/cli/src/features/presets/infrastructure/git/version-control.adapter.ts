import { spawnSync } from 'node:child_process';

import type { VersionControl } from '../../application/contracts';
import { ProjectPath } from '../../domain/shared/value-objects';

// Why: git answers in a second in any project; past this bound a hung git is a defect,
// never a wait.
const TIMEOUT_MILLISECONDS = 30_000;

// Why: a repository of many files lists past the 1 MiB spawnSync keeps by default.
const MAX_BUFFER_BYTES = 268_435_456;

const SEPARATOR = '\0';

// Why: only git's own answer that the folder is in no repository, or is no folder, means so;
// a killed or failing git is a defect.
const NO_REPOSITORY = /not a git repository|cannot change to/i;

// Why: git reads its own configuration from these alone;
// any other variable of the process is left out of its run.
const GIT_VARIABLES = [
  'HOME',
  'PATH',
  'XDG_CONFIG_HOME',
] as const;

interface GitSettings {
  readonly env: Readonly<Record<string, string | undefined>>;
}

const buildGitEnvironment = (env: GitSettings['env']): Readonly<Record<string, string>> =>
  Object.fromEntries(
    GIT_VARIABLES.flatMap((name) => {
      const variable = env[name];

      // Stryker disable next-line ConditionalExpression: spawnSync leaves out a variable set to undefined, so git sees the same variables
      return variable === undefined
        ? []
        : [
            [
              name,
              variable,
            ],
          ];
    }),
  );

interface GitRun {
  readonly gitArguments: readonly string[];
  readonly input?: string;
}

const listPaths = (output: string): readonly ProjectPath[] =>
  output.split(SEPARATOR).flatMap((name) => {
    const path = name === '' ? undefined : ProjectPath.read(name);

    return path === undefined
      ? []
      : [
          path,
        ];
  });

const runGit =
  (settings: GitSettings, project: string) =>
  ({
    gitArguments,
    input,
  }: GitRun): {
    readonly status: number | undefined;
    readonly stderr: string;
    readonly stdout: string;
  } => {
    const run = spawnSync(
      'git',
      [
        '-C',
        project,
        ...gitArguments,
      ],
      {
        encoding: 'utf8',
        env: buildGitEnvironment(settings.env),
        input,
        maxBuffer: MAX_BUFFER_BYTES,
        timeout: TIMEOUT_MILLISECONDS,
      },
    );

    if (run.error !== undefined) {
      // Stryker disable next-line StringLiteral: the message only a person reads
      throw new Error(`git ${gitArguments.join(' ')} failed in ${project}`, {
        cause: run.error,
      });
    }

    if (run.signal !== null) {
      // Stryker disable next-line StringLiteral: the message only a person reads
      throw new Error(`git ${gitArguments.join(' ')} was stopped by ${run.signal} in ${project}`);
    }

    return {
      status: run.status ?? undefined,
      stderr: run.stderr,
      stdout: run.stdout,
    };
  };

const createVersionControl = (settings: GitSettings): VersionControl => ({
  listFiles: (project): readonly ProjectPath[] | undefined => {
    const run = runGit(
      settings,
      project,
    )({
      gitArguments: [
        'ls-files',
        '-z',
        '--cached',
        '--others',
        '--exclude-standard',
      ],
    });

    if (run.status !== 0 && NO_REPOSITORY.test(run.stderr)) {
      return;
    }

    if (run.status !== 0) {
      throw new Error(
        // Stryker disable next-line StringLiteral: the message only a person reads
        `git ls-files failed in ${project} with ${String(run.status)}: ${run.stderr}`,
      );
    }

    return [
      ...new Set(listPaths(run.stdout)),
    ];
  },
  // Why: `check-ignore` exits 1 when it ignores none of the paths, which is an answer,
  // not a failure.
  listIgnored: (project, paths): readonly ProjectPath[] => {
    if (paths.length === 0) {
      return [];
    }

    const run = runGit(
      settings,
      project,
    )({
      gitArguments: [
        'check-ignore',
        '-z',
        '--stdin',
      ],
      input: paths.join(SEPARATOR),
    });

    if (run.status !== 0 && run.status !== 1) {
      // Stryker disable next-line StringLiteral: the message only a person reads
      throw new Error(`git check-ignore failed in ${project} with ${String(run.status)}`);
    }

    return listPaths(run.stdout);
  },
  // Why: git names a file in its short status
  // only when its last commit does not hold it as it stands;
  // each path is asked alone and literally,
  // so no answer needs mapping back and no name is read as a glob.
  listUnrestorable: (project, paths): readonly ProjectPath[] =>
    paths.filter((path) => {
      const run = runGit(
        settings,
        project,
      )({
        gitArguments: [
          '--literal-pathspecs',
          'status',
          '--porcelain',
          '-z',
          '--ignored',
          '--untracked-files=all',
          '--',
          path,
        ],
      });

      if (run.status !== 0) {
        throw new Error(
          // Stryker disable next-line StringLiteral: the message only a person reads
          `git status failed in ${project} with ${String(run.status)}: ${run.stderr}`,
        );
      }

      return run.stdout !== '';
    }),
});

export { createVersionControl };
