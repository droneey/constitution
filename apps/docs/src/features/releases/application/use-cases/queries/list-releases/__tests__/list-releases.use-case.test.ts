import { describe, expect, it } from 'bun:test';

import { createReleasesFixture } from '../../../../../__tests__/releases.fixtures';
import { createReleaseReaderFake } from '../../../../contracts/__tests__/release-reader.fake';
import { createListReleases } from '../list-releases.use-case';

describe('createListReleases', () => {
  it('should list the releases the host serves, under the caller’s signal', async () => {
    // Arrange
    const reader = createReleaseReaderFake(createReleasesFixture());
    const { signal } = new AbortController();

    // Act
    const listed = await createListReleases(reader)(signal);

    // Assert
    expect({
      listed,
      signals: reader.signals,
    }).toStrictEqual({
      listed: createReleasesFixture(),
      signals: [
        signal,
      ],
    });
  });
});
