import type { SortedResult } from 'fumadocs-core/search';
import { z } from 'zod';

import { memoizeUntilSucceeded } from '#/libs/once-succeeded';
import type { Transport } from '#/libs/served-json';
import { readServedJson, ServedJsonStatus } from '#/libs/served-json';

import type { PageSearchPort, SearchResult } from '../../application/contracts';
import { SearchResultKind } from '../../application/contracts';
import { SearchError } from '../../application/errors';

interface StaticPageSearchInput {
  readonly indexAddress: string;
  readonly timeoutMs: number;
  readonly transport: Transport;
}

type SearchClient = ReturnType<
  typeof import('fumadocs-core/search/client/orama-static')['staticClient']
>;

// Why: the engine's own format, which only the engine reads; the check keeps out any other file.
const indexDto = z.looseObject({
  type: z.string(),
});

const kinds: Readonly<Record<SortedResult['type'], SearchResultKind>> = {
  heading: SearchResultKind.Heading,
  page: SearchResultKind.Page,
  text: SearchResultKind.Text,
};

const convertResult = (hit: SortedResult): SearchResult => ({
  breadcrumbs: hit.breadcrumbs ?? [],
  content: hit.content,
  id: hit.id,
  kind: kinds[hit.type],
  ...(hit.table === undefined
    ? {}
    : {
        table: hit.table,
      }),
  url: hit.url,
});

export const createStaticPageSearch = ({
  indexAddress,
  timeoutMs,
  transport,
}: StaticPageSearchInput): PageSearchPort => {
  /** @throws {SearchError} when the site serves no index in time, or none the engine can read */
  const readClient = async (): Promise<SearchClient> => {
    const served = await readServedJson({
      address: indexAddress,
      signal: new AbortController().signal,
      timeoutMs,
      transport,
    });
    const parsed =
      served.status === ServedJsonStatus.Read ? indexDto.safeParse(served.value) : undefined;

    if (parsed?.success !== true) {
      throw new SearchError(
        {
          address: indexAddress,
        },
        {
          cause: parsed?.error ?? served,
        },
      );
    }

    // Why: the engine reads its index only by an address of its own, so it is handed the file
    // already read in time, and no read of its own reaches the network.
    // Why: the engine is loaded on the first search, so no page that is only read loads it.
    const { staticClient } = await import('fumadocs-core/search/client/orama-static');

    return staticClient({
      from: URL.createObjectURL(
        new Blob([
          JSON.stringify(parsed.data),
        ]),
      ),
    });
  };

  // Why: the index is read once for the tab, and a failed read is forgotten, so the next search
  // reads it again; one search's abort never ends the read another awaits.
  const readCachedClient = memoizeUntilSucceeded(readClient);

  return {
    /** @throws {SearchError} when the index of the pages cannot be read */
    search: async (query, signal): Promise<readonly SearchResult[]> => {
      const hits = await (await readCachedClient()).search(query);

      signal.throwIfAborted();

      return hits.map(convertResult);
    },
  };
};
