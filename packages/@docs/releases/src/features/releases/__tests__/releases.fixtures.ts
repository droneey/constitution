import fc from 'fast-check';

import type { Release, ReleaseCandidate } from '../domain/release/types';
import { ReleaseVersion } from '../domain/release/value-objects';

export const createReleaseVersion = (text: string): ReleaseVersion => {
  const version = ReleaseVersion.parse(text);

  if (version === undefined) {
    throw new RangeError(`no release version: ${text}`);
  }

  return version;
};

export const createReleaseCandidate = (
  overrides: Partial<ReleaseCandidate> = {},
): ReleaseCandidate => ({
  carriesSite: true,
  isDraft: false,
  isPrerelease: false,
  tag: 'v1.2.3',
  ...overrides,
});

export const createRelease = (version: string, overrides: Partial<Release> = {}): Release => ({
  isPrerelease: false,
  version: createReleaseVersion(version),
  ...overrides,
});

export const versions: fc.Arbitrary<ReleaseVersion> = fc
  .tuple(fc.nat(12), fc.nat(12), fc.nat(12))
  .map((parts) => createReleaseVersion(parts.join('.')));

export const releases: fc.Arbitrary<readonly Release[]> = fc.array(
  fc.record({
    isPrerelease: fc.boolean(),
    version: versions,
  }),
  {
    maxLength: 8,
  },
);

export const catchFailure = (act: () => unknown): unknown => {
  try {
    return act();
  } catch (error) {
    return error;
  }
};

export const catchRejection = (outcome: Promise<unknown>): Promise<unknown> =>
  outcome.catch((error: unknown) => error);

export const createSignalStoppedAtAsk = (reason: Error, ask: number): AbortSignal => {
  const controller = new AbortController();
  const { signal } = controller;
  const check = signal.throwIfAborted.bind(signal);
  let asked = 0;

  signal.throwIfAborted = (): void => {
    check();
    asked += 1;

    if (asked === ask) {
      controller.abort(reason);
    }
  };

  return signal;
};
