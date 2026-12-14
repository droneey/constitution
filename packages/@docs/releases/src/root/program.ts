import type { ExitCode, StopSignal } from '#/features/releases';
import {
  createLayOutReleases,
  createProgressReporter,
  createReleasesProgram,
} from '#/features/releases';
import { createBunSiteArchive } from '#/features/releases/infrastructure/archive';
import { createFileSystemSiteOutput } from '#/features/releases/infrastructure/file-system';
import type { Fetch } from '#/features/releases/infrastructure/github';
import { createGitHubReleaseSource } from '#/features/releases/infrastructure/github';

interface ProgramInput {
  readonly argv: readonly string[];
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly fetch: Fetch;
  readonly listenForStop: (signal: StopSignal, onStop: () => void) => void;
  readonly writeError: (text: string) => void;
}

const runProgram = ({
  argv,
  env,
  fetch,
  listenForStop,
  writeError,
}: ProgramInput): Promise<ExitCode> =>
  createReleasesProgram({
    // Why: the adapters are built inside the run, so a malformed GITHUB_* variable reaches the
    // program's handler of last resort.
    layOutReleases: (input, signal) =>
      createLayOutReleases({
        progressReporter: createProgressReporter(writeError),
        releaseSource: createGitHubReleaseSource({
          env,
          fetch,
        }),
        siteArchive: createBunSiteArchive(),
        siteOutput: createFileSystemSiteOutput(),
      })(input, signal),
    listenForStop,
    writeError,
  }).run({
    arguments: argv,
    keptReleases: env.KEPT_RELEASES,
  });

export type { ProgramInput };
export { runProgram };
