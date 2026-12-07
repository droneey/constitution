import type { Releases } from '../domain/release/value-objects';
import { Version } from '../domain/release/value-objects';

export const createReleasesFixture = (overrides: Partial<Releases> = {}): Releases => ({
  latest: Version.create('0.70.0'),
  versions: [
    Version.create('0.70.0'),
    Version.create('0.69.2'),
  ],
  ...overrides,
});
