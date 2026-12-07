import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { VersionError } from '../../../domain/release/errors';
import { Version } from '../../../domain/release/value-objects';
import { formatReleaseAddress, readServedVersion } from '../release-address.utils';

describe('formatReleaseAddress', () => {
  it.each([
    {
      address: '/v0.70.0/docs/core/names#main',
      condition: 'a page is asked',
      pageHref: '/docs/core/names#main',
    },
    {
      address: '/v0.70.0/',
      condition: "the site's root is asked",
      pageHref: '/',
    },
  ])(
    "should lead to the same page in the release's site when $condition",
    ({ address, pageHref }) => {
      // Act
      const page = formatReleaseAddress(readServedVersion('/v0.70.0/'), pageHref);

      // Assert
      expect(page).toBe(address);
    },
  );
});

describe('readServedVersion', () => {
  it('should read the release a base serves', () => {
    // Act
    const version = readServedVersion('/v0.70.0/');

    // Assert
    expect<string>(version).toBe('0.70.0');
  });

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
