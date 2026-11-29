import { spawnSync } from 'node:child_process';

import type { VersionControl } from '../../application/contracts';
import { ProjectPath } from '../../domain/shared/value-objects';

// Why: git answers in a second in any project; past this bound a hung git is a defect, never a wait (V#9).
const TIMEOUT_MS = 30_000;

// Why: a repository of many files lists past the 1 MiB spawnSync keeps by default.
const MAX_BUFFER_BYTES = 268_435_456;

const SEPARATOR = '\0';

// Why: only git's own answer that the folder is in no repository, or is no folder, means so; a killed or failing git
// is a defect.
const NO_REPOSITORY = /not a git repository|cannot change to/i;

/** How git is run: the environment built for it. */
interface GitSettings {
  readonly env: Readonly<Record<string, string>>;
}

interface GitRun {
  readonly args: readonly string[];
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
    args,
    input,
  }: GitRun): {
    readonly status: number | null;
    readonly stderr: string;
    readonly stdout: string;
  } => {
    const run = spawnSync(
      'git',
      [
        '-C',
        project,
        ...args,
      ],
      {
        encoding: 'utf8',
        env: settings.env,
        input,
        maxBuffer: MAX_BUFFER_BYTES,
        timeout: TIMEOUT_MS,
      },
    );

    if (run.error !== undefined) {
      throw new Error(`git ${args.join(' ')} failed in ${project}`, {
        cause: run.error,
      });
    }

    if (run.signal !== null) {
      throw new Error(`git ${args.join(' ')} was stopped by ${run.signal} in ${project}`);
    }

    return {
      status: run.status,
      stderr: run.stderr,
      stdout: run.stdout,
    };
  };

/** Creates the version control port over git, each run bounded at 30 s. */
const createVersionControl = (settings: GitSettings): VersionControl => ({
  listFiles: (project): readonly ProjectPath[] | undefined => {
    const run = runGit(
      settings,
      project,
    )({
      args: [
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
        `git ls-files failed in ${project} with ${String(run.status)}: ${run.stderr}`,
      );
    }

    return [
      ...new Set(listPaths(run.stdout)),
    ];
  },
  // Why: `check-ignore` exits 1 when it ignores none of the paths, which is an answer, not a failure.
  listIgnored: (project, paths): readonly ProjectPath[] => {
    if (paths.length === 0) {
      return [];
    }

    const run = runGit(
      settings,
      project,
    )({
      args: [
        'check-ignore',
        '-z',
        '--stdin',
      ],
      input: paths.join(SEPARATOR),
    });

    if (run.status !== 0 && run.status !== 1) {
      throw new Error(`git check-ignore failed in ${project} with ${String(run.status)}`);
    }

    return listPaths(run.stdout);
  },
});

export { createVersionControl };
