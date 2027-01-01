import { describe, expect, it } from 'bun:test';

import { FileTooLargeError, MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import type { ShippedBooks } from '../shipped-books.port';
import type { ShippedFiles } from './shipped-books.fake';

interface ShippedBooksSuiteInput {
  readonly lay: (books: ShippedFiles) => ShippedBooks;
  readonly name: string;
}

const runShippedBooksSuite = ({ lay, name }: ShippedBooksSuiteInput): void => {
  describe(name, () => {
    it('should find a book by its id, and none in an absent folder or one without a record', () => {
      // Arrange
      const shipped = lay({
        left: {
          'core/chapter.yaml': 'requires: []\n',
        },
        std: {
          'book.yaml': 'id: std\n',
        },
      });

      // Act
      const found = [
        shipped.findBook('std'),
        shipped.findBook('none'),
        shipped.findBook('left'),
      ];

      // Assert
      expect(found).toStrictEqual([
        {
          files: [
            {
              path: 'book.yaml',
              text: 'id: std\n',
            },
          ],
          grammars: [],
          name: 'std',
        },
        undefined,
        undefined,
      ]);
    });

    it('should throw FileTooLargeError when a file of a book holds more than the bound', () => {
      // Arrange
      const shipped = lay({
        std: {
          'book.yaml': 'id: std\n',
          'core/chapter.yaml': 'b'.repeat(MAX_TEXT_BYTES + 1),
        },
      });

      // Act
      const read = (): unknown => shipped.findBook('std');

      // Assert
      expect(read).toThrow(FileTooLargeError);
    });
  });
};

export { runShippedBooksSuite };
