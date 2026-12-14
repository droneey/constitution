import type { ReleaseLayout } from '../../domain/release/types';
import type { ReleaseVersion } from '../../domain/release/value-objects';
import type { SiteFile } from './site-archive.port';

interface SiteStaging {
  /**
   * @throws {SiteOutputError} when a document is too large or loads a script from outside the site
   */
  readonly completeSite: (layout: ReleaseLayout, signal: AbortSignal) => Promise<void>;
  readonly copyCurrentBuild: (
    buildFolder: string,
    version: ReleaseVersion,
    signal: AbortSignal,
  ) => Promise<void>;
  readonly discard: () => Promise<void>;
  readonly publish: () => Promise<void>;
  /** @throws {SiteOutputError} when two files of the release take one path */
  readonly writeRelease: (
    version: ReleaseVersion,
    files: readonly SiteFile[],
    signal: AbortSignal,
  ) => Promise<void>;
}

interface SiteOutputPort {
  /** @throws {SiteOutputError} when the output folder already exists */
  readonly open: (outputFolder: string) => Promise<SiteStaging>;
  /** @throws {SiteOutputError} when the manifest cannot be read, or names no release version */
  readonly readCurrentVersion: (manifestFile: string) => Promise<ReleaseVersion>;
}

export type { SiteOutputPort, SiteStaging };
