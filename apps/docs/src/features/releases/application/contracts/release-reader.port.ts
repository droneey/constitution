import type { Releases } from '../../domain/release/value-objects';

export interface ReleaseReaderPort {
  /**
   * @throws {ReleasesError} when the host serves no list of releases in time, or none it can read
   */
  readonly list: (signal: AbortSignal) => Promise<Releases>;
}
