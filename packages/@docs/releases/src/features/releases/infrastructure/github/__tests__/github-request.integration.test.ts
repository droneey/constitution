import { describe, expect, it } from 'bun:test';

import { ReleaseSourceFailure } from '../../../application/errors';
import type { Fetch } from '../github-request';
import { request } from '../github-request';
import { createStalledBodyFetch, createStalledFetch } from './fetch.fake';

// Why: a timeout runs on the real clock, which a unit spec does not read.
const sendStalled = (fetch: Fetch = createStalledFetch()) =>
  request(new URL('https://api.github.com/a'), {
    fetch,
    policy: {
      headers: {},
      maxBytes: 4,
      redirectOrigins: new Set(),
      startOrigin: 'https://api.github.com',
      timeoutMs: 5,
      token: undefined,
    },
    signal: new AbortController().signal,
  }).catch((error: unknown) => error);

describe('request on the clock', () => {
  it('should fail with TimedOut when no answer comes in time', async () => {
    // Act
    const failure = await sendStalled();

    // Assert
    expect(failure).toHaveProperty('code', ReleaseSourceFailure.TimedOut);
  });

  it('should keep the timeout as the cause', async () => {
    // Act
    const failure = await sendStalled();

    // Assert
    expect(failure).toHaveProperty('cause.name', 'TimeoutError');
  });

  it('should fail with TimedOut when the body stops coming before its end', async () => {
    // Act
    const failure = await sendStalled(createStalledBodyFetch());

    // Assert
    expect(failure).toHaveProperty('code', ReleaseSourceFailure.TimedOut);
  });

  it('should fail with TimedOut when the stalled body refuses to be cancelled', async () => {
    // Act
    const failure = await sendStalled(
      createStalledBodyFetch(() => {
        throw new RangeError('cannot cancel');
      }),
    );

    // Assert
    expect(failure).toHaveProperty('code', ReleaseSourceFailure.TimedOut);
  });
});
