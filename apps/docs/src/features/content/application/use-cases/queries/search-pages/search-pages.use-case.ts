import type { PageSearchPort, SearchResult } from '../../../contracts';

/** @throws {SearchError} when the index of the pages cannot be read */
export type SearchPages = (query: string, signal: AbortSignal) => Promise<readonly SearchResult[]>;

export const createSearchPages =
  (pageSearch: PageSearchPort): SearchPages =>
  (query: string, signal: AbortSignal): Promise<readonly SearchResult[]> =>
    pageSearch.search(query, signal);
