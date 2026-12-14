import { describe, expect, it } from 'bun:test';

import { ReleaseSourceError, ReleaseSourceFailure } from '../../../application/errors';
import type { Fetch } from '../github-request';
import { checkAnswered, request } from '../github-request';
import { createFetchFake, createStalledFetch } from './fetch.fake';

type RequestPolicy = Parameters<typeof request>[1]['policy'];

const API = 'https://api.github.com';
const ASSETS = 'https://release-assets.githubusercontent.com';

const createPolicy = (overrides: Partial<RequestPolicy> = {}): RequestPolicy => ({
  headers: {},
  maxBytes: 4,
  redirectOrigins: new Set([
    API,
  ]),
  startOrigin: API,
  timeoutMs: 1000,
  token: 'secret-token',
  ...overrides,
});

const send = (fetch: Fetch, policy = createPolicy(), signal = new AbortController().signal) =>
  request(new URL(`${API}/a`), {
    fetch,
    policy,
    signal,
  }).catch((error: unknown) => error);

describe('request', () => {
  it('should answer the status and the body', async () => {
    // Arrange
    const { fetch } = createFetchFake({
      [`${API}/a`]: {
        body: 'four',
      },
    });

    // Act
    const answer = await send(fetch);

    // Assert
    expect(answer).toStrictEqual({
      body: new TextEncoder().encode('four'),
      status: 200,
    });
  });

  it('should fail with TooLarge when the body passes its bound', async () => {
    // Arrange
    const { fetch } = createFetchFake({
      [`${API}/a`]: {
        body: 'fives',
      },
    });

    // Act
    const failure = await send(fetch);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.TooLarge));
  });

  it('should follow a redirect to a host the policy allows, with the token it carries', async () => {
    // Arrange
    const fake = createFetchFake({
      [`${API}/a`]: {
        headers: {
          location: `${ASSETS}/b`,
        },
        status: 302,
      },
      [`${ASSETS}/b`]: {
        body: 'ok',
      },
    });

    // Act
    const answer = await send(
      fake.fetch,
      createPolicy({
        redirectOrigins: new Set([
          ASSETS,
        ]),
        token: undefined,
      }),
    );

    // Assert
    expect({
      answer,
      sent: fake.sent,
    }).toStrictEqual({
      answer: {
        body: new TextEncoder().encode('ok'),
        status: 200,
      },
      sent: [
        {
          accept: undefined,
          address: `${API}/a`,
          authorization: undefined,
          method: 'GET',
        },
        {
          accept: undefined,
          address: `${ASSETS}/b`,
          authorization: undefined,
          method: 'GET',
        },
      ],
    });
  });

  it.each([
    {
      condition: 'another host',
      location: 'https://example.com/b',
    },
    {
      condition: 'its own host without encryption',
      location: 'http://api.github.com/b',
    },
    {
      condition: 'its own host on another port',
      location: 'https://api.github.com:8443/b',
    },
  ])('should fail with Redirected when an answer redirects to $condition', async ({ location }) => {
    // Arrange
    const { fetch } = createFetchFake({
      [`${API}/a`]: {
        headers: {
          location,
        },
        status: 301,
      },
    });

    // Act
    const failure = await send(fetch);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Redirected));
  });

  it('should cancel the rest of a body past its bound', async () => {
    // Arrange
    const cancelled: unknown[] = [];
    const fetch: Fetch = () =>
      Promise.resolve(
        new Response(
          new ReadableStream({
            cancel: (reason) => {
              cancelled.push(reason);
            },
            start: (controller) => {
              controller.enqueue(new TextEncoder().encode('fives'));
            },
          }),
        ),
      );

    // Act
    const failure = await send(fetch);

    // Assert
    expect({
      cancelled: cancelled.length,
      failure,
    }).toStrictEqual({
      cancelled: 1,
      failure: new ReleaseSourceError(ReleaseSourceFailure.TooLarge),
    });
  });

  it('should send the token to every host of a policy that carries one', async () => {
    // Arrange
    const fake = createFetchFake({
      [`${API}/a`]: {
        body: 'ok',
      },
    });

    // Act
    await send(fake.fetch);

    // Assert
    expect(fake.sent.map(({ authorization }) => authorization)).toStrictEqual([
      'Bearer secret-token',
    ]);
  });

  it('should fail with Redirected when the request starts at a host other than its own', async () => {
    // Arrange
    const fake = createFetchFake({});

    // Act
    const failure = await send(
      fake.fetch,
      createPolicy({
        startOrigin: ASSETS,
      }),
    );

    // Assert
    expect({
      failure,
      sent: fake.sent,
    }).toStrictEqual({
      failure: new ReleaseSourceError(ReleaseSourceFailure.Redirected),
      sent: [],
    });
  });

  it('should fail with Redirected when an answer redirects back to the host it starts at, which only starts it', async () => {
    // Arrange
    const { fetch } = createFetchFake({
      [`${API}/a`]: {
        headers: {
          location: `${API}/b`,
        },
        status: 302,
      },
    });

    // Act
    const failure = await send(
      fetch,
      createPolicy({
        redirectOrigins: new Set([
          ASSETS,
        ]),
      }),
    );

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Redirected));
  });

  it('should fail with Malformed when a redirect names an address that cannot be read', async () => {
    // Arrange
    const { fetch } = createFetchFake({
      [`${API}/a`]: {
        headers: {
          location: 'http://[::1',
        },
        status: 302,
      },
    });

    // Act
    const failure = await send(fetch);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Malformed));
  });

  it('should fail with Redirected after five redirects', async () => {
    // Arrange
    const loop = {
      headers: {
        location: `${API}/a`,
      },
      status: 307,
    };
    const fake = createFetchFake({
      [`${API}/a`]: loop,
    });

    // Act
    const failure = await send(fake.fetch);

    // Assert
    expect({
      failure,
      requests: fake.sent.length,
    }).toStrictEqual({
      failure: new ReleaseSourceError(ReleaseSourceFailure.Redirected),
      requests: 6,
    });
  });

  it('should fail with Malformed when a redirect names no address', async () => {
    // Arrange
    const { fetch } = createFetchFake({
      [`${API}/a`]: {
        status: 308,
      },
    });

    // Act
    const failure = await send(fetch);

    // Assert
    expect(failure).toStrictEqual(new ReleaseSourceError(ReleaseSourceFailure.Malformed));
  });

  it('should fail with Unreachable when the host cannot be reached', async () => {
    // Arrange
    const fetch: Fetch = () => Promise.reject(new TypeError('connection refused'));

    // Act
    const failure = await send(fetch);

    // Assert
    expect(failure).toHaveProperty('code', ReleaseSourceFailure.Unreachable);
  });

  it('should pass on a failure it does not recognise', async () => {
    // Arrange
    const defect = new RangeError('defect');
    const fetch: Fetch = () => Promise.reject(defect);

    // Act
    const failure = await send(fetch);

    // Assert
    expect(failure).toBe(defect);
  });

  it('should pass on the run stopping as it is', async () => {
    // Arrange
    const stop = new AbortController();
    const reason = new RangeError('stopped');
    stop.abort(reason);

    // Act
    const failure = await send(createStalledFetch(), createPolicy(), stop.signal);

    // Assert
    expect(failure).toBe(reason);
  });
});

describe('checkAnswered', () => {
  it.each([
    {
      code: ReleaseSourceFailure.Unauthenticated,
      status: 401,
    },
    {
      code: ReleaseSourceFailure.Forbidden,
      status: 403,
    },
    {
      code: ReleaseSourceFailure.Refused,
      status: 500,
    },
    {
      code: ReleaseSourceFailure.Refused,
      status: 300,
    },
    {
      code: ReleaseSourceFailure.Refused,
      status: 199,
    },
  ])('should fail with $code when GitHub answers $status', ({ code, status }) => {
    // Act
    const check = () =>
      checkAnswered({
        body: new Uint8Array(),
        status,
      });

    // Assert
    expect(check).toThrow(new ReleaseSourceError(code));
  });

  it.each([
    200,
    299,
  ])('should pass an answer of %p', (status) => {
    // Act
    const check = () =>
      checkAnswered({
        body: new Uint8Array(),
        status,
      });

    // Assert
    expect(check).not.toThrow();
  });
});

describe('request in parts and on failure', () => {
  it('should join a body that comes in parts', async () => {
    // Arrange
    const { fetch } = createFetchFake({
      [`${API}/a`]: {
        body: [
          'ab',
          'cd',
        ],
      },
    });

    // Act
    const answer = await send(fetch);

    // Assert
    expect(answer).toStrictEqual({
      body: new TextEncoder().encode('abcd'),
      status: 200,
    });
  });

  it('should send no token where the policy has none', async () => {
    // Arrange
    const fake = createFetchFake({
      [`${API}/a`]: {
        body: 'ok',
      },
    });

    // Act
    await send(
      fake.fetch,
      createPolicy({
        token: undefined,
      }),
    );

    // Assert
    expect(fake.sent[0]?.authorization).toBeUndefined();
  });

  it('should keep the cause when the host cannot be reached', async () => {
    // Arrange
    const unreachable = new TypeError('connection refused');
    const fetch: Fetch = () => Promise.reject(unreachable);

    // Act
    const failure = await send(fetch);

    // Assert
    expect(failure).toHaveProperty('cause', unreachable);
  });
});
