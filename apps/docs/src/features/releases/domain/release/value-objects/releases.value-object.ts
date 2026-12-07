import type { Version } from './version.value-object';

interface Releases {
  readonly latest: Version;
  readonly versions: readonly Version[];
}

const checkIsLatest = (releases: Releases, version: Version): boolean =>
  releases.latest === version;

const Releases = {
  checkIsLatest,
} as const;

export { Releases };
