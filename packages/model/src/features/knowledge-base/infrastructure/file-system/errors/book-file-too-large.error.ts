// Why: the YAML reader holds a text to 1 MiB,
// and a book's largest text holds a few hundred kilobytes,
// so a larger file is refused before it is read whole.
/**
 * The most bytes a text of a book may hold;
 * a larger one fails the read with `BookFileTooLargeError`.
 */
const MAX_BOOK_FILE_BYTES = 1_048_576;

/**
 * A text of a book holds more than `MAX_BOOK_FILE_BYTES`;
 * its path is the folder's path joined with the file's.
 */
class BookFileTooLargeError extends Error {
  public readonly path: string;

  public constructor(path: string) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    super(`${path} holds more than ${MAX_BOOK_FILE_BYTES} bytes`);
    // Stryker disable next-line StringLiteral: the name only labels the error in a trace
    this.name = 'BookFileTooLargeError';
    this.path = path;
  }
}

export { BookFileTooLargeError, MAX_BOOK_FILE_BYTES };
