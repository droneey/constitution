import { describe, expect, it } from 'bun:test';

import { SearchResultKind } from '../../../../contracts';
import { createPageSearchFake } from '../../../../contracts/__tests__/page-search.fake';
import { createSearchPages } from '../search-pages.use-case';

describe('createSearchPages', () => {
  it('should find the results that hold the query, under the caller’s signal', async () => {
    // Arrange
    const bookHit = {
      breadcrumbs: [],
      content: 'Write a book',
      id: 'guides/write-a-book',
      kind: SearchResultKind.Page,
      url: '/docs/guides/write-a-book',
    };
    const reader = createPageSearchFake([
      bookHit,
    ]);
    const { signal } = new AbortController();

    // Act
    const found = await createSearchPages(reader)('BOOK', signal);

    // Assert
    expect({
      found,
      signals: reader.signals,
    }).toStrictEqual({
      found: [
        bookHit,
      ],
      signals: [
        signal,
      ],
    });
  });
});
