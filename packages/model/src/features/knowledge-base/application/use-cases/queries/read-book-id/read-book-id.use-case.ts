import type { BookFiles } from '../../../../domain/book/value-objects';
import { BOOK_FILE } from '../../../../domain/book/value-objects';
import type { BookId } from '../../../../domain/shelf/value-objects';
import type { ReadingDependencies } from '../read-book';
import { createReadBook } from '../read-book';

/**
 * Reads the id a book's `book.yaml` gives it, none where the book gives none;
 * no other file of the book is read.
 */
const createReadBookId =
  (ports: ReadingDependencies) =>
  (book: BookFiles): BookId | undefined =>
    createReadBook(ports)({
      // Stryker disable next-line ConditionalExpression,MethodExpression: book.yaml alone gives the id, so the rest is left unread
      files: book.files.filter(({ path }) => path === BOOK_FILE),
      grammars: [],
      name: book.name,
    }).book?.id;

export { createReadBookId };
