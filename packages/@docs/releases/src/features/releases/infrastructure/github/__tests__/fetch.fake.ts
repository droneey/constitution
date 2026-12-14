import type { Fetch } from '../github-request';

interface HeldAnswer {
  readonly body?: string | Uint8Array | readonly string[];
  readonly headers?: Readonly<Record<string, string>>;
  readonly status?: number;
}

interface SentRequest {
  readonly accept: string | undefined;
  readonly address: string;
  readonly authorization: string | undefined;
  readonly method: string;
}

interface FetchFake {
  readonly fetch: Fetch;
  readonly sent: SentRequest[];
}

class UnmatchedRequestError extends Error {
  public constructor(address: string) {
    super(`GET ${address}`);
    this.name = new.target.name;
  }
}

const REDIRECT = /^30[12378]$/u;

const createBody = (body: HeldAnswer['body']): ConstructorParameters<typeof Response>[0] => {
  if (body === undefined) {
    // Why: a Response has no body only when it is handed null, as the platform's API spells it.
    // ast-grep-ignore: undefined-is-the-only-absence@typescript
    return null;
  }

  if (typeof body === 'string' || body instanceof Uint8Array) {
    return body;
  }

  return new ReadableStream({
    start: (controller) => {
      for (const part of body) {
        controller.enqueue(new TextEncoder().encode(part));
      }

      controller.close();
    },
  });
};

const createFetchFake = (answers: Readonly<Record<string, HeldAnswer>>): FetchFake => {
  const sent: SentRequest[] = [];
  const fetch: Fetch = async (url, init) => {
    const held = answers[url.href];
    const headers = new Headers(init.headers);

    sent.push({
      accept: headers.get('Accept') ?? undefined,
      address: url.href,
      authorization: headers.get('Authorization') ?? undefined,
      method: init.method ?? 'GET',
    });

    if (held === undefined) {
      throw new UnmatchedRequestError(url.href);
    }

    init.signal?.throwIfAborted();

    const location = held.headers?.location;

    if (
      init.redirect !== 'manual' &&
      location !== undefined &&
      REDIRECT.test(String(held.status))
    ) {
      return fetch(new URL(location, url), init);
    }

    return new Response(createBody(held.body), {
      headers: held.headers ?? {},
      status: held.status ?? 200,
    });
  };

  return {
    fetch,
    sent,
  };
};

const createStalledFetch =
  (): Fetch =>
  (_url, init): Promise<Response> =>
    new Promise((_resolve, reject) => {
      if (init.signal?.aborted === true) {
        reject(init.signal.reason);
      }

      init.signal?.addEventListener('abort', () => {
        reject(init.signal?.reason);
      });
    });

const createStalledBodyFetch =
  (cancel: () => void = () => undefined): Fetch =>
  (): Promise<Response> =>
    Promise.resolve(
      new Response(
        new ReadableStream({
          cancel,
          start: (controller) => {
            controller.enqueue(new TextEncoder().encode('a'));
          },
        }),
      ),
    );

export type { HeldAnswer };
export { createFetchFake, createStalledBodyFetch, createStalledFetch, UnmatchedRequestError };
