import type { ReleaseVersion } from '../value-objects';

interface ReleaseCandidate {
  readonly carriesSite: boolean;
  readonly isDraft: boolean;
  readonly isPrerelease: boolean;
  readonly tag: string;
}

interface Release {
  readonly isPrerelease: boolean;
  readonly version: ReleaseVersion;
}

interface ReleaseLayout {
  readonly latest: ReleaseVersion;
  readonly servesCurrent: boolean;
  readonly unpacked: readonly ReleaseVersion[];
  readonly versions: readonly ReleaseVersion[];
}

export type { Release, ReleaseCandidate, ReleaseLayout };
