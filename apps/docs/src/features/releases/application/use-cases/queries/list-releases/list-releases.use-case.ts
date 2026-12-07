import type { Releases } from '../../../../domain/release/value-objects';
import type { ReleaseReaderPort } from '../../../contracts';

/** @throws {ReleasesError} when the host serves no list of releases in time, or none it can read */
export type ListReleases = (signal: AbortSignal) => Promise<Releases>;

export const createListReleases =
  (releases: ReleaseReaderPort): ListReleases =>
  (signal: AbortSignal): Promise<Releases> =>
    releases.list(signal);
