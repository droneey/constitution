import { FileTooLargeError, MAX_TEXT_BYTES } from '../../../domain/generation/errors';
import type { ShippedBooks } from '../shipped-books.port';

type ShippedFiles = Readonly<Record<string, Readonly<Record<string, string>>>>;

const createShippedBooksFake = (books: ShippedFiles = {}): ShippedBooks => ({
  findBook: (id) => {
    const files = books[id];

    return files?.['book.yaml'] === undefined
      ? undefined
      : {
          files: Object.entries(files).map(([path, text]) => {
            if (Buffer.byteLength(text) > MAX_TEXT_BYTES) {
              throw new FileTooLargeError(`/release/books/${id}/${path}`);
            }

            return {
              path,
              text,
            };
          }),
          grammars: [],
          name: id,
        };
  },
});

export type { ShippedFiles };
export { createShippedBooksFake };
