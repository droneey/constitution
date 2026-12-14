import { describe, expect, it } from 'bun:test';

import type { BookPage, BookTerm } from '../../../domain/page/types';
import type { BookReaderPort } from '../book-reader.port';

interface BookReaderCase {
  readonly bookReader: BookReaderPort;
  readonly leave: () => void;
  readonly pages: readonly BookPage[];
  readonly terms: readonly BookTerm[];
}

export const describeBookReader = (name: string, createCase: () => BookReaderCase): void => {
  describe(`${name} as a book reader`, () => {
    it("should list the book's pages", () => {
      // Arrange
      const { bookReader, leave, pages } = createCase();

      // Act
      const listed = bookReader.listPages();
      leave();

      // Assert
      expect(listed).toStrictEqual(pages);
    });

    it("should list the book's terms", () => {
      // Arrange
      const { bookReader, leave, terms } = createCase();

      // Act
      const listed = bookReader.listTerms();
      leave();

      // Assert
      expect(listed).toStrictEqual(terms);
    });
  });
};
