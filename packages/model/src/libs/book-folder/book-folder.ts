import {
  closeSync,
  existsSync,
  fstatSync,
  lstatSync,
  openSync,
  readdirSync,
  readFileSync,
} from 'node:fs';
import { join, relative, sep } from 'node:path';

// Why: a lib imports no code of the program, so it writes the model's `BookFiles` shape out itself.
/**
 * A book's files as `createReadBook` takes them: the name it was looked for by,
 * and each file's path and text.
 */
interface BookFolderFiles {
  readonly files: readonly {
    readonly path: string;
    readonly text: string;
  }[];
  readonly name: string;
}

// Why: the YAML reader holds a text to 1 MiB,
// and a book's largest file holds a few hundred kilobytes,
// so a larger file is refused before it is read whole.
/**
 * The most bytes a file of a book may hold;
 * a larger one fails the read with `BookFileTooLargeError`.
 */
const MAX_BOOK_FILE_BYTES = 1_048_576;

// Why: a text holding a NUL byte is a binary file, which no book copies.
const NUL = '\0';

/**
 * A file of a book holds more than `MAX_BOOK_FILE_BYTES`;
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

// Why: Bun's recursive `readdirSync` descends into a linked folder,
// so the walk is by hand and stops at each link.
const listFiles = (folder: string): readonly string[] =>
  readdirSync(folder, {
    withFileTypes: true,
  }).flatMap((entry) => {
    const path = join(folder, entry.name);

    return entry.isDirectory()
      ? listFiles(path)
      : [
          path,
        ];
  });

const holdDescriptor = (
  descriptor: number,
): Disposable & {
  readonly descriptor: number;
} => ({
  descriptor,
  [Symbol.dispose]: (): void => {
    closeSync(descriptor);
  },
});

// Why: a link is no text of the book's, so it reads as none; the size is read before any byte is.
const readText = (path: string): string | undefined => {
  if (lstatSync(path).isSymbolicLink()) {
    return;
  }

  using file = holdDescriptor(openSync(path, 'r'));

  if (fstatSync(file.descriptor).size > MAX_BOOK_FILE_BYTES) {
    throw new BookFileTooLargeError(path);
  }

  return readFileSync(file.descriptor, 'utf8');
};

/**
 * Reads the book that lies in a folder on disk, a link to one included, into its files:
 * each file's path from the folder,
 * with `/` between its parts, and its text, a link or a binary file left out.
 * It names the book by the name it is given, and reads none where the folder is absent.
 *
 * @throws {BookFileTooLargeError} when a file of the book holds more than `MAX_BOOK_FILE_BYTES`
 */
const readBookFolder = (folder: string, name: string): BookFolderFiles | undefined =>
  existsSync(folder)
    ? {
        files: listFiles(folder)
          .toSorted()
          .flatMap((path) => {
            const text = readText(path);

            return text === undefined || text.includes(NUL)
              ? []
              : [
                  {
                    path: relative(folder, path).split(sep).join('/'),
                    text,
                  },
                ];
          }),
        name,
      }
    : undefined;

export type { BookFolderFiles };
export { BookFileTooLargeError, MAX_BOOK_FILE_BYTES, readBookFolder };
