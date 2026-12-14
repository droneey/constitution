import type { BookPage, BookTerm } from '../../../domain/page/types';
import type { BookReaderPort } from '../book-reader.port';

interface BookFake {
  readonly pages?: readonly BookPage[];
  readonly terms?: readonly BookTerm[];
}

export const createBookReaderFake = (book: BookFake | Error = {}): BookReaderPort => {
  const read = (): BookFake => {
    if (book instanceof Error) {
      throw book;
    }

    return book;
  };

  return {
    listPages: () => read().pages ?? [],
    listTerms: () => read().terms ?? [],
  };
};
