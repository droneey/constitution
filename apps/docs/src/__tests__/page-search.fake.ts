import type { createSearchPages } from '#/features/content';

type PageSearch = Parameters<typeof createSearchPages>[0];
type SearchResult = Awaited<ReturnType<PageSearch['search']>>[number];

export const createFakePageSearch = (results: readonly SearchResult[]): PageSearch => ({
  search: (query: string): Promise<readonly SearchResult[]> =>
    Promise.resolve(
      results.filter((found) => found.content.toLowerCase().includes(query.toLowerCase())),
    ),
});
