import { describe, expect, it } from 'bun:test';

import { createProgressReporterFake } from '#/kernel/contracts/__tests__/progress-reporter.fake';

import {
  catchFailure,
  createReleaseCandidate,
  createReleaseVersion,
} from '../../../../__tests__/releases.fixtures';
import { createReleaseSourceFake } from '../../../contracts/__tests__/release-source.fake';
import {
  createSiteArchiveFake,
  SITE_FILE_PATH,
} from '../../../contracts/__tests__/site-archive.fake';
import { createSiteOutputFake } from '../../../contracts/__tests__/site-output.fake';
import { InvalidReleasesInputError } from '../../../errors';
import type { Progress } from '../../../types';
import { ProgressKind } from '../../../types';
import { createLayOutReleases, parseLayOutReleasesInput } from '../lay-out-releases.use-case';

const releaseArguments = [
  '/app/.output/public',
  '/app/book/package.json',
  '/app/releases',
];

const createInput = (keptCount: number) => ({
  currentBuild: '/app/.output/public',
  keptCount,
  manifestFile: '/app/book/package.json',
  outputFolder: '/app/releases',
});

describe('parseLayOutReleasesInput', () => {
  it.each([
    {
      expected: 10,
      keptReleases: undefined,
    },
    {
      expected: 0,
      keptReleases: '0',
    },
    {
      expected: 100,
      keptReleases: '100',
    },
  ])(
    'should keep $expected releases when KEPT_RELEASES is $keptReleases',
    ({ expected, keptReleases }) => {
      // Act
      const input = parseLayOutReleasesInput({
        arguments: releaseArguments,
        keptReleases,
      });

      // Assert
      expect(input).toStrictEqual(createInput(expected));
    },
  );

  it.each([
    {
      condition: 'KEPT_RELEASES is past one page of releases',
      given: releaseArguments,
      keptReleases: '101',
      problems: [
        'KEPT_RELEASES',
      ],
    },
    {
      condition: 'KEPT_RELEASES is no whole number',
      given: releaseArguments,
      keptReleases: '1.5',
      problems: [
        'KEPT_RELEASES',
      ],
    },
    {
      condition: 'KEPT_RELEASES is empty',
      given: releaseArguments,
      keptReleases: '',
      problems: [
        'KEPT_RELEASES',
      ],
    },
    {
      condition: 'an argument is missing',
      given: releaseArguments.slice(1),
      keptReleases: '1',
      problems: [
        'arguments',
      ],
    },
    {
      condition: 'an argument is empty',
      given: [
        '',
        ...releaseArguments.slice(1),
      ],
      keptReleases: '1',
      problems: [
        'arguments',
      ],
    },
    {
      condition: 'both are wrong',
      given: [],
      keptReleases: 'ten',
      problems: [
        'arguments',
        'KEPT_RELEASES',
      ],
    },
  ])(
    'should fail with InvalidReleasesInputError when $condition',
    ({ given, keptReleases, problems }) => {
      // Act
      const failure = catchFailure(() =>
        parseLayOutReleasesInput({
          arguments: given,
          keptReleases,
        }),
      );

      // Assert
      expect(failure).toStrictEqual(new InvalidReleasesInputError(problems));
    },
  );
});

describe('layOutReleases', () => {
  const current = createReleaseVersion('0.98.0');
  const kept = createReleaseVersion('0.97.0');
  const site = new TextEncoder().encode('<html>0.97.0</html>');

  const createPorts = (failure?: Error) => ({
    progressReporter: createProgressReporterFake<Progress>(),
    releaseSource: createReleaseSourceFake({
      candidates: [
        createReleaseCandidate({
          tag: 'v0.97.0',
        }),
      ],
      latest: kept,
      sites: new Map([
        [
          kept,
          site,
        ],
      ]),
    }),
    siteArchive: createSiteArchiveFake(),
    siteOutput: createSiteOutputFake({
      current,
      ...(failure === undefined
        ? {}
        : {
            failure,
          }),
    }),
  });

  it('should unpack each kept release, serve the current build beside them and publish the site', async () => {
    // Arrange
    const ports = createPorts();

    // Act
    await createLayOutReleases(ports)(createInput(10), new AbortController().signal);

    // Assert
    expect<unknown>({
      calls: ports.releaseSource.calls,
      copied: ports.siteOutput.record.copied,
      events: ports.siteOutput.record.events,
      releases: [
        ...ports.siteOutput.record.releases,
      ],
      reports: ports.progressReporter.reports,
    }).toStrictEqual({
      calls: [
        'list',
        'latest',
        'download 0.97.0',
      ],
      copied: [
        '/app/.output/public as 0.98.0',
      ],
      events: [
        'open /app/releases',
        'publish',
      ],
      releases: [
        [
          '0.97.0',
          [
            {
              content: site,
              path: SITE_FILE_PATH,
            },
          ],
        ],
      ],
      reports: [
        {
          kind: 'unpacking',
          version: '0.97.0',
        },
        {
          kind: 'serving-current',
          version: '0.98.0',
        },
        {
          kind: 'latest',
          version: '0.97.0',
        },
      ],
    });
  });

  it('should lay the site out with the releases it keeps and the latest', async () => {
    // Arrange
    const ports = createPorts();

    // Act
    await createLayOutReleases(ports)(createInput(10), new AbortController().signal);

    // Assert
    expect<unknown>(ports.siteOutput.record.completed).toStrictEqual([
      {
        latest: '0.97.0',
        servesCurrent: true,
        unpacked: [
          '0.97.0',
        ],
        versions: [
          '0.98.0',
          '0.97.0',
        ],
      },
    ]);
  });

  it('should copy no current build when a kept release carries its version', async () => {
    // Arrange
    const ports = createPorts();
    const keptCurrent = createLayOutReleases({
      ...ports,
      siteOutput: createSiteOutputFake({
        current: kept,
      }),
    });

    // Act
    await keptCurrent(createInput(10), new AbortController().signal);

    // Assert
    expect<unknown>(ports.progressReporter.reports).toStrictEqual([
      {
        kind: ProgressKind.Unpacking,
        version: '0.97.0',
      },
      {
        kind: ProgressKind.Latest,
        version: '0.97.0',
      },
    ]);
  });

  it('should ask GitHub nothing and serve the current build alone when it keeps no release', async () => {
    // Arrange
    const ports = createPorts();

    // Act
    await createLayOutReleases(ports)(createInput(0), new AbortController().signal);

    // Assert
    expect<unknown>({
      calls: ports.releaseSource.calls,
      completed: ports.siteOutput.record.completed,
    }).toStrictEqual({
      calls: [],
      completed: [
        {
          latest: '0.98.0',
          servesCurrent: true,
          unpacked: [],
          versions: [
            '0.98.0',
          ],
        },
      ],
    });
  });

  it('should discard the site and publish nothing when a step fails', async () => {
    // Arrange
    const failure = new RangeError('disk full');
    const ports = createPorts(failure);

    // Act
    const thrown = await createLayOutReleases(ports)(
      createInput(10),
      new AbortController().signal,
    ).catch((error: unknown) => error);

    // Assert
    expect<unknown>({
      events: ports.siteOutput.record.events,
      thrown,
    }).toStrictEqual({
      events: [
        'open /app/releases',
        'discard',
      ],
      thrown: failure,
    });
  });

  it('should fail with what stopped the run when the site cannot be discarded either', async () => {
    // Arrange
    const failure = new RangeError('disk full');
    const ports = createPorts(failure);
    const siteOutput = {
      ...ports.siteOutput,
      open: async (outputFolder: string) => ({
        ...(await ports.siteOutput.open(outputFolder)),
        discard: () => Promise.reject(new RangeError('read-only disk')),
      }),
    };

    // Act
    const thrown = await createLayOutReleases({
      ...ports,
      siteOutput,
    })(createInput(10), new AbortController().signal).catch((error: unknown) => error);

    // Assert
    expect(thrown).toBe(failure);
  });

  it('should report that GitHub names no latest release, and serve the current build as the latest', async () => {
    // Arrange
    const ports = {
      ...createPorts(),
      releaseSource: createReleaseSourceFake({
        candidates: [],
        sites: new Map(),
      }),
    };

    // Act
    await createLayOutReleases(ports)(createInput(10), new AbortController().signal);

    // Assert
    expect<unknown>(ports.progressReporter.reports).toStrictEqual([
      {
        kind: ProgressKind.NoLatest,
        version: current,
      },
      {
        kind: ProgressKind.ServingCurrent,
        version: current,
      },
      {
        kind: ProgressKind.Latest,
        version: current,
      },
    ]);
  });

  it('should publish nothing when the run stops once the site is complete', async () => {
    // Arrange
    const ports = createPorts();
    const stop = new AbortController();
    const reason = new RangeError('stopped');
    const siteOutput = {
      ...ports.siteOutput,
      open: async (outputFolder: string) => {
        const staging = await ports.siteOutput.open(outputFolder);

        return {
          ...staging,
          completeSite: async (...given: Parameters<typeof staging.completeSite>) => {
            await staging.completeSite(...given);
            stop.abort(reason);
          },
        };
      },
    };

    // Act
    const thrown = await createLayOutReleases({
      ...ports,
      siteOutput,
    })(createInput(10), stop.signal).catch((error: unknown) => error);

    // Assert
    expect<unknown>({
      events: ports.siteOutput.record.events,
      thrown,
    }).toStrictEqual({
      events: [
        'open /app/releases',
        'discard',
      ],
      thrown: reason,
    });
  });
});
