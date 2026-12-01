import { describe, expect, it } from 'bun:test';

import { createFakePageSearch } from '#/__tests__/page-search.fake';

import { SearchResultKind } from '../../../../../domain/search/entities';
import { createSearchPages } from '../search-pages.use-case';

const packPage = {
  breadcrumbs: [],
  content: 'Write a book',
  id: '/docs/guides/write-a-book',
  kind: SearchResultKind.Page,
  url: '/docs/guides/write-a-book',
};

describe('createSearchPages', () => {
  it('should find the results that match the query', async () => {
    // Arrange
    const searchPages = createSearchPages(
      createFakePageSearch([
        packPage,
        {
          ...packPage,
          content: 'Choose blocks',
          id: '/docs/guides/declare-the-books',
          url: '/docs/guides/declare-the-books',
        },
      ]),
    );

    // Act
    const results = await searchPages('book');

    // Assert
    expect(results).toStrictEqual([
      packPage,
    ]);
  });
});
