import { describe, expect, it } from 'bun:test';

import {
  buildBookId,
  buildRequirement,
} from '../../../../../domain/shelf/value-objects/__tests__/shelf.fixtures';
import { buildBook, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createReadJoinedBook } from '../read-joined-book';

const readJoinedBook = createReadJoinedBook(fakeLibrary.ports);

describe('createReadJoinedBook', () => {
  it('should name each requirement the library cannot meet', () => {
    // Act
    const { missing } = readJoinedBook({
      book: buildBook('corp'),
      library: [],
    });

    // Assert
    expect(missing).toStrictEqual([
      buildRequirement('std'),
      buildRequirement('std:code'),
    ]);
  });

  it('should join the book it requires, read through the port, into its context', () => {
    // Act
    const { missing, read } = readJoinedBook({
      book: buildBook('corp'),
      library: [
        buildBook('std'),
      ],
    });

    // Assert
    expect({
      books: read.context.books,
      missing,
    }).toStrictEqual({
      books: [
        {
          id: buildBookId('std'),
          requires: [],
        },
      ],
      missing: [],
    });
  });
});
