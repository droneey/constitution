import { describe, expect, it } from 'bun:test';

import type { SiteArchivePort, SiteFile } from '../site-archive.port';

interface SiteArchiveCase {
  readonly archive: Uint8Array;
  readonly files: readonly SiteFile[];
  readonly siteArchive: SiteArchivePort;
}

export const describeSiteArchive = (
  name: string,
  createCase: () => Promise<SiteArchiveCase>,
): void => {
  describe(`${name} as a site archive`, () => {
    it('should unpack the files the archive holds', async () => {
      // Arrange
      const { archive, files, siteArchive } = await createCase();

      // Act
      const unpacked = await siteArchive.unpack(archive);

      // Assert
      expect(unpacked).toStrictEqual(files);
    });
  });
};
