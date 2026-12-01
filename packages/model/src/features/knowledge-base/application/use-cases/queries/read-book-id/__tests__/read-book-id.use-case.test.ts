import { describe, expect, it } from 'bun:test';

import { buildBookId } from '../../../../../domain/shelf/value-objects/__tests__/shelf.fixtures';
import { buildBook, buildBookAt, fakeLibrary } from '../../../__tests__/books.fixtures';
import { createReadBookId } from '../read-book-id.use-case';

const readBookId = createReadBookId(fakeLibrary.ports);

describe('createReadBookId', () => {
  it.each([
    {
      book: buildBookAt('corp', './node_modules/corp'),
      condition: 'when its book.yaml gives one, whatever name it was found by',
      id: buildBookId('corp'),
    },
    {
      book: buildBook('broken'),
      condition: 'when it holds no book.yaml',
      id: undefined,
    },
  ])('should read the id $id $condition', ({ book, id }) => {
    // Act
    const read = readBookId(book);

    // Assert
    expect(read).toBe(id);
  });
});
