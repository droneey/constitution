import type { BookPage, BookTerm } from '../../../domain/page/types';
import type { BookReaderPort } from '../book-reader.port';

interface BookFake {
  readonly pages?: readonly BookPage[];
  readonly terms?: readonly BookTerm[];
}

export const createBookReaderFake = ({ pages = [], terms = [] }: BookFake): BookReaderPort => ({
  listPages: () => pages,
  listTerms: () => terms,
});
