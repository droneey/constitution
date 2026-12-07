import type { PageSearchPort, SearchResult } from '../page-search.port';

interface PageSearchFake extends PageSearchPort {
  readonly signals: AbortSignal[];
}

export const createPageSearchFake = (results: readonly SearchResult[]): PageSearchFake => {
  const signals: AbortSignal[] = [];

  return {
    search: (query, signal): Promise<readonly SearchResult[]> => {
      signals.push(signal);

      return Promise.resolve(
        results.filter((found) => found.content.toLowerCase().includes(query.toLowerCase())),
      );
    },
    signals,
  };
};
