import { describe, expect, it } from 'bun:test';

import type { ReleaseCandidate } from '../../../domain/release/types';
import type { ReleaseVersion } from '../../../domain/release/value-objects';
import type { ReleaseSourcePort } from '../release-source.port';

interface ReleaseSourceCase {
  readonly candidates: readonly ReleaseCandidate[];
  readonly latest: ReleaseVersion;
  readonly site: Uint8Array;
  readonly source: ReleaseSourcePort;
}

export const describeReleaseSource = (
  name: string,
  createCase: () => Promise<ReleaseSourceCase>,
): void => {
  describe(`${name} as a release source`, () => {
    it('should list the releases', async () => {
      // Arrange
      const { candidates, source } = await createCase();

      // Act
      const listed = await source.listReleases(new AbortController().signal);

      // Assert
      expect(listed).toStrictEqual(candidates);
    });

    it('should name the latest release', async () => {
      // Arrange
      const { latest, source } = await createCase();

      // Act
      const found = await source.findLatestRelease(new AbortController().signal);

      // Assert
      expect(found).toBe(latest);
    });

    it('should download the site of a release', async () => {
      // Arrange
      const { latest, site, source } = await createCase();

      // Act
      const downloaded = await source.downloadSite(latest, new AbortController().signal);

      // Assert
      expect(downloaded).toStrictEqual(site);
    });
  });
};
