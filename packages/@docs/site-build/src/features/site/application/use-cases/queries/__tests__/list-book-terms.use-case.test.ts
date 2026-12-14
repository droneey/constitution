import { describe, expect, it } from 'bun:test';

import { createBookTermFixture } from '../../../../__tests__/site.fixtures';
import { createBookReaderFake } from '../../../contracts/__tests__/book-reader.fake';
import { createListBookTerms } from '../list-book-terms.use-case';

describe('createListBookTerms', () => {
  it('should list the terms the book defines', () => {
    // Arrange
    const terms = [
      createBookTermFixture(),
    ];
    const query = createListBookTerms({
      bookReader: createBookReaderFake({
        terms,
      }),
    });

    // Act
    const answer = query();

    // Assert
    expect(answer).toStrictEqual(terms);
  });
});
