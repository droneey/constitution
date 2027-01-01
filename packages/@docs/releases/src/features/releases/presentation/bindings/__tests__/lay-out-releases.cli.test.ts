import { describe, expect, it } from 'bun:test';

import { describeProgressReporter } from '#/kernel/contracts/__tests__/progress-reporter.suite';

import { createReleaseVersion } from '../../../__tests__/releases.fixtures';
import {
  ReleaseSourceError,
  ReleaseSourceFailure,
  SiteArchiveError,
  SiteArchiveFailure,
  SiteOutputError,
  SiteOutputFailure,
} from '../../../application/errors';
import { ProgressKind } from '../../../application/types';
import type { LayOutReleases } from '../../../application/use-cases';
import { StopSignal } from '../../constants';
import { createProgressReporter, createReleasesProgram } from '../lay-out-releases.cli';

const releaseArguments = [
  '/app/.output/public',
  '/app/book/package.json',
  '/app/releases',
];

interface ProgramRun {
  readonly exitCode: number;
  readonly written: string;
}

interface RunSettings {
  readonly arguments?: readonly string[];
  readonly keptReleases?: string;
  readonly stopBy?: StopSignal;
}

const runWith = async (
  layOutReleases: LayOutReleases,
  { arguments: given = releaseArguments, keptReleases = '10', stopBy }: RunSettings = {},
): Promise<ProgramRun> => {
  const written: string[] = [];
  const listeners = new Map<StopSignal, () => void>();
  const exitCode = await createReleasesProgram({
    layOutReleases: async (input, signal) => {
      if (stopBy !== undefined) {
        listeners.get(stopBy)?.();
        signal.throwIfAborted();
      }

      await layOutReleases(input, signal);
    },
    listenForStop: (signal, onStop) => {
      listeners.set(signal, onStop);
    },
    writeError: (text) => {
      written.push(text);
    },
  }).run({
    arguments: given,
    keptReleases,
  });

  return {
    exitCode,
    written: written.join(''),
  };
};

const failWith =
  (failure: unknown): LayOutReleases =>
  () =>
    Promise.reject(failure);

describe('createReleasesProgram', () => {
  it('should end with 0 and write nothing when the releases are laid out', async () => {
    // Act
    const run = await runWith(() => Promise.resolve());

    // Assert
    expect(run).toStrictEqual({
      exitCode: 0,
      written: '',
    });
  });

  it('should end with 2 and name all that is malformed when an argument is missing and KEPT_RELEASES is no number', async () => {
    // Act
    const run = await runWith(() => Promise.resolve(), {
      arguments: releaseArguments.slice(1),
      keptReleases: 'ten',
    });

    // Assert
    expect(run).toStrictEqual({
      exitCode: 2,
      written:
        'releases: arguments and KEPT_RELEASES malformed\n→ run `releases <current build> <package manifest> <output folder>` with KEPT_RELEASES a whole number from 0 to 100, and each GITHUB_* variable as GitHub names it\n',
    });
  });

  it.each([
    {
      condition: 'GitHub cannot be read',
      failure: new ReleaseSourceError(ReleaseSourceFailure.TimedOut),
      written: '✗ releases: GitHub did not answer in time; run it again later\n',
    },
    {
      condition: 'an archive cannot be unpacked',
      failure: new SiteArchiveError(SiteArchiveFailure.EntryOutside),
      written:
        '✗ releases: a release archive names a file outside itself; check the release on GitHub\n',
    },
    {
      condition: 'the site cannot be written',
      failure: new SiteOutputError({
        code: SiteOutputFailure.OutputExists,
        path: '/app/releases',
      }),
      written:
        '✗ releases: the output folder exists; remove it, or name a new one: "/app/releases"\n',
    },
  ])(
    'should end with 1 and say what happened and what to do when $condition',
    async ({ failure, written }) => {
      // Act
      const run = await runWith(failWith(failure));

      // Assert
      expect(run).toStrictEqual({
        exitCode: 1,
        written,
      });
    },
  );

  it('should end with 70 and name the defect, never its message, when a defect stops the run', async () => {
    // Act
    const run = await runWith(failWith(new RangeError('https://signed.example/?token=secret')));

    // Assert
    expect(run).toStrictEqual({
      exitCode: 70,
      written:
        '✗ releases: a defect stopped the run (RangeError); report it with the command line that ran it\n',
    });
  });

  it.each([
    {
      exitCode: 130,
      stopBy: StopSignal.Interrupt,
    },
    {
      exitCode: 143,
      stopBy: StopSignal.Terminate,
    },
  ])('should end with $exitCode when $stopBy stops the run', async ({ exitCode, stopBy }) => {
    // Act
    const run = await runWith(() => Promise.resolve(), {
      stopBy,
    });

    // Assert
    expect(run).toStrictEqual({
      exitCode,
      written: '✗ releases: stopped before the site was published\n',
    });
  });
});

describeProgressReporter('the command line progress reporter', () => {
  const lines: string[] = [];

  return {
    progresses: [
      {
        kind: ProgressKind.Unpacking,
        version: createReleaseVersion('0.97.0'),
      },
      {
        kind: ProgressKind.Latest,
        version: createReleaseVersion('0.97.0'),
      },
    ],
    readReported: () => lines,
    reported: [
      'Unpacking v0.97.0.\n',
      'Latest: v0.97.0.\n',
    ],
    reporter: createProgressReporter((text) => {
      lines.push(text);
    }),
  };
});

describe('createProgressReporter', () => {
  it.each([
    {
      kind: ProgressKind.Unpacking,
      written: 'Unpacking v0.97.0.\n',
    },
    {
      kind: ProgressKind.ServingCurrent,
      written: 'Serving the current build under v0.97.0.\n',
    },
    {
      kind: ProgressKind.Latest,
      written: 'Latest: v0.97.0.\n',
    },
    {
      kind: ProgressKind.NoLatest,
      written:
        'GitHub names no latest release the site serves: v0.97.0, the current build, is the latest.\n',
    },
  ])('should write the $kind progress on its own line', ({ kind, written }) => {
    // Arrange
    const lines: string[] = [];
    const reporter = createProgressReporter((text) => {
      lines.push(text);
    });

    // Act
    reporter.report({
      kind,
      version: createReleaseVersion('0.97.0'),
    });

    // Assert
    expect(lines).toStrictEqual([
      written,
    ]);
  });
});
