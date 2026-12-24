import { describe, expect, it } from 'bun:test';

import { createPageResult } from '#/__tests__/search-pages.fake';

import { createPageSearchFake } from '../../../../contracts/__tests__/page-search.fake';
import { createSearchPages } from '../search-pages.use-case';

describe('createSearchPages', () => {
  it('should find the results that hold the query, under the caller’s signal', async () => {
    // Arrange
    const reader = createPageSearchFake([
      createPageResult('Write a book'),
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
        createPageResult('Write a book'),
      ],
      signals: [
        signal,
      ],
    });
  });
});
