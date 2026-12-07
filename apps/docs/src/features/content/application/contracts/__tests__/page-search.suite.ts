import { describe, expect, it } from 'bun:test';

import type { PageSearchPort } from '../page-search.port';

interface PageSearchCase {
  readonly query: string;
  readonly search: PageSearchPort;
  readonly url: string;
}

const createSignal = (): AbortSignal => new AbortController().signal;

// Why: one suite for the fake and every adapter, so each answers as the port promises.
export const describePageSearch = (
  name: string,
  createCase: () => Promise<PageSearchCase>,
): void => {
  describe(`${name} as a page search`, () => {
    it('should find the page whose text holds the query', async () => {
      // Arrange
      const { query, search, url } = await createCase();

      // Act
      const results = await search.search(query, createSignal());

      // Assert
      expect(results.map((found) => found.url)).toContain(url);
    });

    it('should find nothing when no page holds the query', async () => {
      // Arrange
      const { search } = await createCase();

      // Act
      const results = await search.search('xylophone', createSignal());

      // Assert
      expect(results).toStrictEqual([]);
    });
  });
};
