import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { VersionError } from '../../../domain/release/errors';
import { Version } from '../../../domain/release/value-objects';
import { formatReleaseAddress, readServedVersion } from '../release-address.utils';

describe('readServedVersion', () => {
  it.each([
    '/',
    '/docs/',
    '/v0.70/',
    '/x0.70.0/',
  ])('should refuse %p, which serves no release', (servedBase) => {
    // Act
    const read = (): Version => readServedVersion(servedBase);

    // Assert
    expect(read).toThrow(VersionError);
  });
});

const versions = fc
  .tuple(fc.nat(), fc.nat(), fc.nat())
  .map((parts) => Version.create(parts.join('.')));

const checkReadsBack = (version: Version): boolean =>
  readServedVersion(formatReleaseAddress(version, '/')) === version;

describe('readServedVersion, for any release', () => {
  it("should read back the release from the root of its site's address", () => {
    // Act
    const assertProperty = () => fc.assert(fc.property(versions, checkReadsBack));

    // Assert
    expect(assertProperty).not.toThrow();
  });
});
