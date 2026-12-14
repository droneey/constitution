import { describe, expect, it } from 'bun:test';

import { createBookPageFixture } from '../../../../__tests__/site.fixtures';
import { createBookReaderFake } from '../../../contracts/__tests__/book-reader.fake';
import { createListBookPages } from '../list-book-pages.use-case';

describe('createListBookPages', () => {
  it('should list the pages the book holds', () => {
    // Arrange
    const pages = [
      createBookPageFixture(),
    ];
    const query = createListBookPages({
      bookReader: createBookReaderFake({
        pages,
      }),
    });

    // Act
    const answer = query();

    // Assert
    expect(answer).toStrictEqual(pages);
  });
});
