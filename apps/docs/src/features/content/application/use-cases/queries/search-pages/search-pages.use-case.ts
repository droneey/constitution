import type { FaultReporterPort } from '#/kernel/contracts';

import type { PageSearchPort, SearchResult } from '../../../contracts';

interface SearchPagesPorts {
  readonly faultReporter: FaultReporterPort;
  readonly pageSearch: PageSearchPort;
}

/** @throws {SearchError} when the index of the pages cannot be read */
export type SearchPages = (query: string, signal: AbortSignal) => Promise<readonly SearchResult[]>;

export const createSearchPages =
  ({ faultReporter, pageSearch }: SearchPagesPorts): SearchPages =>
  async (query: string, signal: AbortSignal): Promise<readonly SearchResult[]> => {
    try {
      return await pageSearch.search(query, signal);
    } catch (error) {
      if (!signal.aborted) {
        faultReporter.report(error);
      }

      throw error;
    }
  };
