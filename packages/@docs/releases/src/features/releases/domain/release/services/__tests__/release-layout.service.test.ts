import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import {
  createReleaseCandidate,
  createReleaseVersion,
  releases,
  versions,
} from '../../../../__tests__/releases.fixtures';
import type { Release, ReleaseLayout } from '../../types';
import { layOutReleases, selectKeptReleases } from '../release-layout.service';

interface LaidOut {
  readonly current: string;
  readonly kept: readonly Release[];
  readonly layout: ReleaseLayout;
}

describe('selectKeptReleases', () => {
  it.each([
    {
      candidate: createReleaseCandidate({
        isDraft: true,
      }),
      condition: 'a draft',
    },
    {
      candidate: createReleaseCandidate({
        tag: 'v1.2.3-rc.1',
      }),
      condition: 'a tag that names no release version',
    },
    {
      candidate: createReleaseCandidate({
        tag: 'v0.95.0',
      }),
      condition: 'the last release whose site Trusted Types block',
    },
    {
      candidate: createReleaseCandidate({
        tag: 'v0.9.0',
      }),
      condition: 'an older release',
    },
    {
      candidate: createReleaseCandidate({
        carriesSite: false,
      }),
      condition: 'no archive of the site with its checksum',
    },
  ])('should leave out $condition', ({ candidate }) => {
    // Act
    const kept = selectKeptReleases(
      [
        candidate,
      ],
      10,
    );

    // Assert
    expect(kept).toStrictEqual([]);
  });

  it('should keep the newest releases, at most as many as asked, in the order of their versions', () => {
    // Arrange
    const candidates = [
      createReleaseCandidate({
        tag: 'v0.99.10',
      }),
      createReleaseCandidate({
        isPrerelease: true,
        tag: 'v0.100.0',
      }),
      createReleaseCandidate({
        tag: 'v0.95.1',
      }),
      createReleaseCandidate({
        tag: 'v10.0.0',
      }),
    ];

    // Act
    const kept = selectKeptReleases(candidates, 3);

    // Assert
    expect<unknown>(kept).toStrictEqual([
      {
        isPrerelease: false,
        version: '10.0.0',
      },
      {
        isPrerelease: true,
        version: '0.100.0',
      },
      {
        isPrerelease: false,
        version: '0.99.10',
      },
    ]);
  });
});

describe('layOutReleases', () => {
  it('should serve the current build beside the releases where none carries its version', () => {
    // Arrange
    const kept: readonly Release[] = [
      {
        isPrerelease: true,
        version: createReleaseVersion('0.10.0'),
      },
      {
        isPrerelease: false,
        version: createReleaseVersion('0.9.0'),
      },
      {
        isPrerelease: false,
        version: createReleaseVersion('0.8.0'),
      },
    ];

    // Act
    const layout = layOutReleases({
      current: createReleaseVersion('0.11.0'),
      kept,
      latest: createReleaseVersion('0.9.0'),
    });

    // Assert
    expect<unknown>(layout).toStrictEqual({
      latest: '0.9.0',
      servesCurrent: true,
      unpacked: [
        '0.10.0',
        '0.9.0',
        '0.8.0',
      ],
      versions: [
        '0.11.0',
        '0.9.0',
        '0.8.0',
      ],
    });
  });

  it.each([
    {
      condition: 'GitHub names no latest release',
      latest: undefined,
    },
    {
      condition: 'GitHub names a release the host does not keep',
      latest: createReleaseVersion('0.8.0'),
    },
  ])('should lead to the current build where $condition', ({ latest }) => {
    // Arrange
    const kept: readonly Release[] = [
      {
        isPrerelease: false,
        version: createReleaseVersion('0.9.0'),
      },
    ];

    // Act
    const layout = layOutReleases({
      current: createReleaseVersion('0.9.0'),
      kept,
      latest,
    });

    // Assert
    expect<unknown>(layout).toStrictEqual({
      latest: '0.9.0',
      servesCurrent: false,
      unpacked: [
        '0.9.0',
      ],
      versions: [
        '0.9.0',
      ],
    });
  });

  it('should list a pre-release only where it is the latest', () => {
    // Arrange
    const kept: readonly Release[] = [
      {
        isPrerelease: true,
        version: createReleaseVersion('1.0.0'),
      },
      {
        isPrerelease: true,
        version: createReleaseVersion('0.9.0'),
      },
    ];

    // Act
    const layout = layOutReleases({
      current: createReleaseVersion('1.0.0'),
      kept,
      latest: undefined,
    });

    // Assert
    expect<unknown>(layout.versions).toStrictEqual([
      '1.0.0',
    ]);
  });

  describe('for any releases, current build and latest release GitHub names', () => {
    const layouts = fc
      .tuple(
        releases,
        versions,
        fc.option(versions, {
          nil: undefined,
        }),
      )
      .map(([kept, current, latest]) => ({
        current,
        kept,
        layout: layOutReleases({
          current,
          kept,
          latest,
        }),
      }));

    it.each([
      {
        invariant: 'list the latest release',
        holds: ({ layout }: LaidOut) => layout.versions.includes(layout.latest),
      },
      {
        invariant: 'serve every release it lists',
        holds: ({ current, layout }: LaidOut) =>
          layout.versions.every(
            (version) =>
              layout.unpacked.includes(version) || (layout.servesCurrent && version === current),
          ),
      },
      {
        invariant: 'list each version once, newest first',
        holds: ({ layout }: LaidOut) =>
          layout.versions.every(
            (version, index) =>
              index === 0 || Bun.semver.order(layout.versions[index - 1] ?? '', version) === 1,
          ),
      },
      {
        invariant: 'list no pre-release but the latest',
        holds: ({ kept, layout }: LaidOut) =>
          layout.versions.every(
            (version) =>
              version === layout.latest ||
              kept.some((release) => release.version === version && !release.isPrerelease) ||
              !kept.some((release) => release.version === version),
          ),
      },
      {
        invariant: 'serve the current build',
        holds: ({ current, layout }: LaidOut) =>
          layout.servesCurrent || layout.unpacked.some((version) => version === current),
      },
    ])('should $invariant', ({ holds }) => {
      // Act
      const assertProperty = () => fc.assert(fc.property(layouts, holds));

      // Assert
      expect(assertProperty).not.toThrow();
    });
  });
});
