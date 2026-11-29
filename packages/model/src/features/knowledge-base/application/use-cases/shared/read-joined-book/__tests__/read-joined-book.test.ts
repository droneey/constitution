import { describe, expect, it } from 'bun:test';

import { bookIdOf } from '../../../../../domain/shelf/value-objects/__tests__/shelf.fixtures';
import { bookOf, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createReadJoinedBook } from '../read-joined-book';

describe('createReadJoinedBook', () => {
  it.each<{
    readonly condition: string;
    readonly library: readonly string[];
    readonly missing: ReturnType<ReturnType<typeof createReadJoinedBook>>['missing'];
  }>([
    {
      condition: 'when the library holds the book it requires',
      library: [
        'std',
      ],
      missing: [],
    },
    {
      condition: 'when the library is empty',
      library: [],
      missing: [
        {
          book: bookIdOf('std'),
          slice: undefined,
        },
        {
          book: bookIdOf('std'),
          slice: '_code',
        },
      ],
    },
  ])('should name each requirement the library cannot meet $condition', ({ library, missing }) => {
    // Arrange
    const readJoinedBook = createReadJoinedBook(fakeLibrary.ports);

    // Act
    const joined = readJoinedBook({
      book: bookOf('corp'),
      library: library.map(bookOf),
    });

    // Assert
    expect(joined.missing).toStrictEqual(missing);
  });

  it('should join the book it requires, read through the port, into its context', () => {
    // Arrange
    const readJoinedBook = createReadJoinedBook(fakeLibrary.ports);

    // Act
    const joined = readJoinedBook({
      book: bookOf('corp'),
      library: [
        bookOf('std'),
      ],
    });

    // Assert
    expect(joined.read.context.books).toStrictEqual([
      {
        id: bookIdOf('std'),
        requires: [],
      },
    ]);
  });
});
