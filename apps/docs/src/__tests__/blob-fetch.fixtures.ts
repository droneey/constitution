import { afterAll, beforeAll } from 'bun:test';

// Why: the search engine reads its index by the blob address its adapter hands it, which is read
// from the process's own memory and never reaches the network.
export const letBlobsThrough = (): void => {
  const refusingFetch = globalThis.fetch;

  beforeAll(() => {
    globalThis.fetch = Object.assign(
      (input: RequestInfo | URL): Promise<Response> =>
        String(input).startsWith('blob:') ? Bun.fetch(input) : refusingFetch(input),
      refusingFetch,
    );
  });

  afterAll(() => {
    globalThis.fetch = refusingFetch;
  });
};
