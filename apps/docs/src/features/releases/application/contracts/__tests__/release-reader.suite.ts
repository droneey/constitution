import { describe, expect, it } from 'bun:test';

import type { Releases } from '../../../domain/release/value-objects';
import type { ReleaseReaderPort } from '../release-reader.port';

interface ReleaseReaderCase {
  readonly reader: ReleaseReaderPort;
  readonly releases: Releases;
}

// Why: one suite for the fake and every adapter, so each answers as the port promises.
export const describeReleaseReader = (
  name: string,
  createCase: () => Promise<ReleaseReaderCase>,
): void => {
  describe(`${name} as a release reader`, () => {
    it('should list every release with the latest', async () => {
      // Arrange
      const { reader, releases } = await createCase();

      // Act
      const listed = await reader.list(new AbortController().signal);

      // Assert
      expect(listed).toStrictEqual(releases);
    });
  });
};
