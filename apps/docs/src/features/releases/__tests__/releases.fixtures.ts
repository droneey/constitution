import { ReleasesError, ReleasesFailure } from '../application/errors';
import type { Releases } from '../domain/release/value-objects';
import { Version } from '../domain/release/value-objects';

export const createReleasesFixture = (): Releases => ({
  latest: Version.create('0.70.0'),
  versions: [
    Version.create('0.70.0'),
    Version.create('0.69.2'),
  ],
});

export const createUnreachableError = (): ReleasesError =>
  new ReleasesError({
    code: ReleasesFailure.Unreachable,
    details: {
      address: '/versions.json',
    },
  });
