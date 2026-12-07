import { describe, expect, it } from 'bun:test';

import { Version } from '../../../../../domain/release/value-objects';
import { createReleaseReaderFake } from '../../../../contracts/__tests__/release-reader.fake';
import { createListReleases } from '../list-releases.use-case';

describe('createListReleases', () => {
  it('should list the releases the host serves, under the caller’s signal', async () => {
    // Arrange
    const releases = {
      latest: Version.create('0.70.0'),
      versions: [
        Version.create('0.70.0'),
      ],
    };
    const reader = createReleaseReaderFake(releases);
    const { signal } = new AbortController();

    // Act
    const listed = await createListReleases(reader)(signal);

    // Assert
    expect({
      listed,
      signals: reader.signals,
    }).toStrictEqual({
      listed: releases,
      signals: [
        signal,
      ],
    });
  });
});
