import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';
import { ZodError } from 'zod';

import type { Release } from '../release-layout.utils';
import {
  checkArchiveMatches,
  findLatestRelease,
  layOutReleases,
  selectKeptReleases,
} from '../release-layout.utils';
import {
  createGitHubRelease,
  createTaggedGitHubRelease,
  releases,
  versions,
} from './release-layout.fixtures';

interface LaidOut {
  readonly current: string;
  readonly kept: readonly Release[];
  readonly layout: ReturnType<typeof layOutReleases>;
}

describe('selectKeptReleases', () => {
  it.each([
    {
      condition: 'a draft',
      release: createGitHubRelease({
        draft: true,
      }),
    },
    {
      condition: 'a tag that names no release version',
      release: createGitHubRelease({
        tag: 'v1.2.3-rc.1',
      }),
    },
    {
      condition: 'a tag with no leading v',
      release: createGitHubRelease({
        tag: '1.2.3',
      }),
    },
    {
      condition: 'a tag with text before its version',
      release: createGitHubRelease({
        tag: 'docs-v1.2.3',
      }),
    },
    {
      condition: 'the last release whose site Trusted Types block',
      release: createGitHubRelease({
        tag: 'v0.95.0',
      }),
    },
    {
      condition: 'an older release',
      release: createGitHubRelease({
        tag: 'v0.9.0',
      }),
    },
    {
      condition: 'no archive of the site',
      release: createGitHubRelease({
        assets: [
          {
            name: 'constitution-docs.tar.gz.sha256',
          },
        ],
      }),
    },
    {
      condition: 'no checksum of the archive',
      release: createGitHubRelease({
        assets: [
          {
            name: 'constitution-docs.tar.gz',
          },
        ],
      }),
    },
  ])('should leave out $condition', ({ release }) => {
    // Act
    const kept = selectKeptReleases(
      [
        release,
      ],
      10,
    );

    // Assert
    expect(kept).toStrictEqual([]);
  });

  it('should keep the newest releases, at most as many as asked, in the order of their versions', () => {
    // Arrange
    const answer = [
      createGitHubRelease({
        tag: 'v0.99.10',
      }),
      createGitHubRelease({
        prerelease: true,
        tag: 'v0.100.0',
      }),
      createGitHubRelease({
        tag: 'v0.95.1',
      }),
      createGitHubRelease({
        tag: 'v10.0.0',
      }),
    ];

    // Act
    const kept = selectKeptReleases(answer, 3);

    // Assert
    expect(kept).toStrictEqual([
      {
        prerelease: false,
        version: '10.0.0',
      },
      {
        prerelease: true,
        version: '0.100.0',
      },
      {
        prerelease: false,
        version: '0.99.10',
      },
    ]);
  });

  it('should return the releases or refuse the answer with a ZodError for any answer', () => {
    // Arrange
    const answers = fc.oneof(
      fc
        .array(
          fc.record({
            draft: fc.boolean(),
            prerelease: fc.boolean(),
            tagName: fc.oneof(
              versions.map((version) => `v${version}`),
              fc.string(),
            ),
          }),
        )
        .map((listed) =>
          listed.map(({ draft, prerelease, tagName }) =>
            createGitHubRelease({
              draft,
              prerelease,
              tag: tagName,
            }),
          ),
        ),
      fc.jsonValue(),
    );
    const checkKeepsOrRefuses = (answer: unknown): boolean => {
      try {
        return Array.isArray(selectKeptReleases(answer, 10));
      } catch (error) {
        return error instanceof ZodError;
      }
    };

    // Act
    const assertProperty = () => fc.assert(fc.property(answers, checkKeepsOrRefuses));

    // Assert
    expect(assertProperty).not.toThrow();
  });
});

describe('findLatestRelease', () => {
  it.each([
    {
      answer: createTaggedGitHubRelease('v1.2.3'),
      condition: 'a release',
      expected: '1.2.3',
    },
    {
      answer: createTaggedGitHubRelease('nightly'),
      condition: 'a tag that names no release version',
      expected: undefined,
    },
    {
      answer: {
        message: 'Not Found',
      },
      condition: 'no release',
      expected: undefined,
    },
  ])('should read $expected from an answer that names $condition', ({ answer, expected }) => {
    // Act
    const latest = findLatestRelease(answer);

    // Assert
    expect(latest).toBe(expected);
  });
});

describe('checkArchiveMatches', () => {
  it.each([
    {
      checksumFile:
        'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb  constitution-docs.tar.gz\n',
      condition: 'the checksum of the archive',
      expected: true,
    },
    {
      checksumFile:
        '3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d  constitution-docs.tar.gz\n',
      condition: 'the checksum of another file',
      expected: false,
    },
  ])('should answer $expected for $condition', ({ checksumFile, expected }) => {
    // Act
    const matches = checkArchiveMatches(checksumFile, new TextEncoder().encode('a'));

    // Assert
    expect(matches).toBe(expected);
  });
});

describe('layOutReleases', () => {
  it('should serve the current build beside the releases where none carries its version', () => {
    // Arrange
    const kept: readonly Release[] = [
      {
        prerelease: true,
        version: '0.10.0-candidate',
      },
      {
        prerelease: false,
        version: '0.9.0',
      },
      {
        prerelease: false,
        version: '0.8.0',
      },
    ];

    // Act
    const layout = layOutReleases(kept, '0.11.0', '0.9.0');

    // Assert
    expect(layout).toStrictEqual({
      latest: '0.9.0',
      servesCurrent: true,
      unpacked: [
        '0.10.0-candidate',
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
      gitHubLatest: undefined,
    },
    {
      condition: 'GitHub names a release the host does not keep',
      gitHubLatest: '0.8.0',
    },
  ])('should lead to the current build where $condition', ({ gitHubLatest }) => {
    // Arrange
    const kept: readonly Release[] = [
      {
        prerelease: false,
        version: '0.9.0',
      },
    ];

    // Act
    const layout = layOutReleases(kept, '0.9.0', gitHubLatest);

    // Assert
    expect(layout).toStrictEqual({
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
        prerelease: true,
        version: '1.0.0',
      },
      {
        prerelease: true,
        version: '0.9.0',
      },
    ];

    // Act
    const layout = layOutReleases(kept, '1.0.0', undefined);

    // Assert
    expect(layout.versions).toStrictEqual([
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
      .map(([kept, current, gitHubLatest]) => ({
        current,
        kept,
        layout: layOutReleases(kept, current, gitHubLatest),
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
              kept.some((release) => release.version === version && !release.prerelease) ||
              !kept.some((release) => release.version === version),
          ),
      },
      {
        invariant: 'serve the current build',
        holds: ({ current, layout }: LaidOut) =>
          layout.servesCurrent || layout.unpacked.includes(current),
      },
    ])('should $invariant', ({ holds }) => {
      // Act
      const assertProperty = () => fc.assert(fc.property(layouts, holds));

      // Assert
      expect(assertProperty).not.toThrow();
    });
  });
});
