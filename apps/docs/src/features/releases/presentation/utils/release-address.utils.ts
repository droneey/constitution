import { Version } from '../../domain/release/value-objects';

// Why: the host serves each release's site under `/v<version>/`.
const RELEASE_PREFIX = '/v';

const formatReleaseAddress = (version: Version, pageHref: string): string =>
  `${RELEASE_PREFIX}${version}${pageHref}`;

/** @throws {VersionError} when the base names no release's site */
const readServedVersion = (servedBase: string): Version =>
  Version.create(
    servedBase.startsWith(RELEASE_PREFIX)
      ? servedBase.slice(RELEASE_PREFIX.length, -1)
      : servedBase,
  );

export { formatReleaseAddress, readServedVersion };
