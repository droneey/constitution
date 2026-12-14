import { ReleaseSourceError, ReleaseSourceFailure } from '../../application/errors';
import { MAX_REDIRECTS } from './github.constants';
import { HttpStatus } from './http-status.constants';

type Fetch = (url: URL, init: RequestInit) => Promise<Response>;

interface RequestPolicy {
  readonly headers: Readonly<Record<string, string>>;
  readonly maxBytes: number;
  readonly redirectOrigins: ReadonlySet<string>;
  readonly startOrigin: string;
  readonly timeoutMs: number;
  readonly token: string | undefined;
}

interface Answer {
  readonly body: Uint8Array;
  readonly status: number;
}

const redirectStatuses: ReadonlySet<number> = new Set([
  HttpStatus.MovedPermanently,
  HttpStatus.Found,
  HttpStatus.SeeOther,
  HttpStatus.TemporaryRedirect,
  HttpStatus.PermanentRedirect,
]);

const failureByStatus: ReadonlyMap<number, ReleaseSourceFailure> = new Map([
  [
    HttpStatus.Unauthorized,
    ReleaseSourceFailure.Unauthenticated,
  ],
  [
    HttpStatus.Forbidden,
    ReleaseSourceFailure.Forbidden,
  ],
]);

const readChunks = async (
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
  signal: AbortSignal,
): Promise<readonly Uint8Array[]> => {
  const reader = body.getReader();
  // Why: a body whose source ignores the signal never ends a pending read; cancelling it does.
  const stop = (): void => {
    reader.cancel(signal.reason).catch(() => undefined);
  };
  const chunks: Uint8Array[] = [];
  let size = 0;

  signal.addEventListener('abort', stop);

  for (;;) {
    // biome-ignore lint/performance/noAwaitInLoops: a body is read one chunk after the other
    const { done, value: chunk } = await reader.read();

    signal.throwIfAborted();

    if (done) {
      return chunks;
    }

    size += chunk.byteLength;

    if (size > maxBytes) {
      stop();
      throw new ReleaseSourceError(ReleaseSourceFailure.TooLarge);
    }

    chunks.push(chunk);
  }
};

const readBounded = async (
  response: Response,
  maxBytes: number,
  signal: AbortSignal,
): Promise<Uint8Array> => {
  const chunks = response.body === null ? [] : await readChunks(response.body, maxBytes, signal);
  const size = chunks.reduce((total, chunk) => total + chunk.byteLength, 0);

  const body = new Uint8Array(size);

  chunks.reduce((offset, chunk) => {
    body.set(chunk, offset);

    return offset + chunk.byteLength;
  }, 0);

  return body;
};

const buildHeaders = (policy: RequestPolicy): Readonly<Record<string, string>> =>
  policy.token === undefined
    ? policy.headers
    : {
        ...policy.headers,
        Authorization: `Bearer ${policy.token}`,
      };

interface Hop {
  readonly fetch: Fetch;
  readonly policy: RequestPolicy;
  readonly signal: AbortSignal;
}

const follow = async (url: URL, { fetch, policy, signal }: Hop): Promise<Answer> => {
  let address = url;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    if (
      hop === 0
        ? address.origin !== policy.startOrigin
        : !policy.redirectOrigins.has(address.origin)
    ) {
      throw new ReleaseSourceError(ReleaseSourceFailure.Redirected);
    }

    // biome-ignore lint/performance/noAwaitInLoops: each hop follows the address the last one answered
    const response = await fetch(address, {
      headers: buildHeaders(policy),
      redirect: 'manual',
      signal,
    });
    const location = response.headers.get('location');

    if (!redirectStatuses.has(response.status)) {
      return {
        body: await readBounded(response, policy.maxBytes, signal),
        status: response.status,
      };
    }

    await response.body?.cancel();

    if (location === null) {
      throw new ReleaseSourceError(ReleaseSourceFailure.Malformed);
    }

    const next = URL.parse(location, address.href);

    if (next === null) {
      throw new ReleaseSourceError(ReleaseSourceFailure.Malformed);
    }

    address = next;
  }

  throw new ReleaseSourceError(ReleaseSourceFailure.Redirected);
};

/**
 * @throws {ReleaseSourceError} when the request times out, cannot reach its host, is redirected
 * outside the policy or answers too much; the run's own cancellation is thrown as it is
 */
const request = async (
  url: URL,
  {
    fetch,
    policy,
    signal,
  }: {
    fetch: Fetch;
    policy: RequestPolicy;
    signal: AbortSignal;
  },
): Promise<Answer> => {
  const deadline = AbortSignal.timeout(policy.timeoutMs);

  try {
    return await follow(url, {
      fetch,
      policy,
      signal: AbortSignal.any([
        signal,
        deadline,
      ]),
    });
  } catch (error) {
    if (deadline.aborted) {
      throw new ReleaseSourceError(ReleaseSourceFailure.TimedOut, {
        cause: error,
      });
    }

    if (error instanceof TypeError) {
      throw new ReleaseSourceError(ReleaseSourceFailure.Unreachable, {
        cause: error,
      });
    }

    throw error;
  }
};

/** @throws {ReleaseSourceError} when the answer refuses the request */
const checkAnswered = ({ status }: Answer): void => {
  if (status < HttpStatus.Ok || status >= HttpStatus.MultipleChoices) {
    throw new ReleaseSourceError(failureByStatus.get(status) ?? ReleaseSourceFailure.Refused);
  }
};

export type { Answer, Fetch };
export { checkAnswered, request };
