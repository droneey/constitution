import { gzipSync } from 'node:zlib';

import { describe, expect, it } from 'bun:test';

import { describeSiteArchive } from '../../../application/contracts/__tests__/site-archive.suite';
import { SiteArchiveError, SiteArchiveFailure } from '../../../application/errors';
import { createBunSiteArchive } from '../bun-site-archive.adapter';
import { createArchive, createTarball, MemberKind } from './archive.fixtures';

const unpack = (archive: Uint8Array) =>
  createBunSiteArchive()
    .unpack(archive)
    .catch((error: unknown) => error);

describeSiteArchive('the Bun site archive', async () => ({
  archive: createArchive([
    {
      content: '<html></html>',
      name: 'docs/index.html',
    },
  ]),
  files: [
    {
      content: new TextEncoder().encode('<html></html>'),
      path: 'docs/index.html',
    },
  ],
  siteArchive: createBunSiteArchive(),
}));

describe('createBunSiteArchive', () => {
  it('should leave out a link and keep the regular files', async () => {
    // Arrange
    const archive = createArchive([
      {
        kind: MemberKind.SymbolicLink,
        linkTarget: '../../',
        name: 'assets',
      },
      {
        content: 'a',
        name: 'index.html',
      },
    ]);

    // Act
    const files = await unpack(archive);

    // Assert
    expect(files).toStrictEqual([
      {
        content: new TextEncoder().encode('a'),
        path: 'index.html',
      },
    ]);
  });

  it.each([
    {
      condition: 'climbs out of the archive',
      name: '../escape.html',
    },
    {
      condition: 'is the parent folder itself',
      name: '..',
    },
    {
      condition: 'climbs out through a folder',
      name: 'docs/../../escape.html',
    },
    {
      condition: 'is the release folder itself',
      name: 'docs/..',
    },
    {
      condition: 'is absolute',
      name: '/escape.html',
    },
  ])(
    'should fail with EntryOutside when a name $condition, whatever the names beside it',
    async ({ name }) => {
      // Act
      const failure = await unpack(
        createArchive([
          {
            content: 'x',
            name: 'index.html',
          },
          {
            content: 'x',
            name,
          },
        ]),
      );

      // Assert
      expect(failure).toStrictEqual(new SiteArchiveError(SiteArchiveFailure.EntryOutside));
    },
  );

  it('should unpack an archive of as many files as its bound', async () => {
    // Arrange
    const archive = createArchive(
      Array.from(
        {
          length: 10_000,
        },
        (_, index) => ({
          name: `${index}.html`,
        }),
      ),
    );

    // Act
    const files = await unpack(archive);

    // Assert
    expect(files).toHaveLength(10_000);
  });

  it('should fail with TooLarge when the archive holds one file past its bound', async () => {
    // Arrange
    const archive = createArchive(
      Array.from(
        {
          length: 10_001,
        },
        (_, index) => ({
          name: `${index}.html`,
        }),
      ),
    );

    // Act
    const failure = await unpack(archive);

    // Assert
    expect(failure).toStrictEqual(new SiteArchiveError(SiteArchiveFailure.TooLarge));
  });

  it('should unpack an archive as large as its bound once unpacked', async () => {
    // Act
    const files = await unpack(gzipSync(new Uint8Array(268_435_456)));

    // Assert
    expect(files).toStrictEqual([]);
  });

  it('should fail with TooLarge when the archive unpacks past its bound', async () => {
    // Arrange
    const archive = gzipSync(new Uint8Array(268_435_457));

    // Act
    const failure = await unpack(archive);

    // Assert
    expect(failure).toHaveProperty('code', SiteArchiveFailure.TooLarge);
  });

  it('should fail with Unreadable when the archive is no gzip', async () => {
    // Act
    const failure = await unpack(new TextEncoder().encode('no gzip'));

    // Assert
    expect(failure).toHaveProperty('code', SiteArchiveFailure.Unreadable);
  });

  it("should keep zlib's failure as the cause when the archive is no gzip", async () => {
    // Act
    const failure = await unpack(new TextEncoder().encode('no gzip'));

    // Assert
    expect(failure).toHaveProperty('cause.code', 'Z_DATA_ERROR');
  });

  it('should fail with Unreadable when the archive is cut short', async () => {
    // Arrange
    const tarball = createTarball([
      {
        content: 'a'.repeat(1024),
        name: 'docs/index.html',
      },
    ]);

    // Act
    const failure = await unpack(gzipSync(tarball.subarray(0, 612)));

    // Assert
    expect(failure).toHaveProperty('code', SiteArchiveFailure.Unreadable);
  });

  it('should fail with Unreadable when the tarball is damaged', async () => {
    // Act
    const failure = await unpack(gzipSync(new TextEncoder().encode('no tarball'.repeat(100))));

    // Assert
    expect(failure).toHaveProperty('code', SiteArchiveFailure.Unreadable);
  });
});

describe('createBunSiteArchive on a damaged tarball', () => {
  it("should keep the reader's failure as the cause", async () => {
    // Act
    const failure = await unpack(gzipSync(new TextEncoder().encode('no tarball'.repeat(100))));

    // Assert
    expect(failure).toHaveProperty('cause.name', 'Error');
  });
});
