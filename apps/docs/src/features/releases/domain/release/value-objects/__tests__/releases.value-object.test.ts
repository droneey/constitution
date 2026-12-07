import { describe, expect, it } from 'bun:test';

import { Releases } from '../releases.value-object';
import { Version } from '../version.value-object';

const releases: Releases = {
  latest: Version.create('0.70.0'),
  versions: [
    Version.create('0.70.0'),
    Version.create('0.69.2'),
  ],
};

describe('Releases.checkIsLatest', () => {
  it.each([
    {
      expected: true,
      version: '0.70.0',
    },
    {
      expected: false,
      version: '0.69.2',
    },
  ])('should answer $expected for $version', ({ expected, version }) => {
    // Act
    const latest = Releases.checkIsLatest(releases, Version.create(version));

    // Assert
    expect(latest).toBe(expected);
  });
});
