import type { ReleaseCandidate } from '../../domain/release/types';
import type { ReleaseVersion } from '../../domain/release/value-objects';

interface ReleaseSourcePort {
  /** @throws {ReleaseSourceError} when it cannot be read, in time or at all, or fails its digest */
  readonly downloadSite: (version: ReleaseVersion, signal: AbortSignal) => Promise<Uint8Array>;
  /** @throws {ReleaseSourceError} when the latest release cannot be read, in time or at all */
  readonly findLatestRelease: (signal: AbortSignal) => Promise<ReleaseVersion | undefined>;
  /** @throws {ReleaseSourceError} when the releases cannot be read, in time or at all */
  readonly listReleases: (signal: AbortSignal) => Promise<readonly ReleaseCandidate[]>;
}

export type { ReleaseSourcePort };
