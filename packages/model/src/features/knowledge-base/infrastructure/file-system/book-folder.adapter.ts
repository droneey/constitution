import {
  closeSync,
  existsSync,
  fstatSync,
  lstatSync,
  openSync,
  readdirSync,
  readFileSync,
  statSync,
} from 'node:fs';
import { join } from 'node:path';

import type { BookFiles } from '../../domain/book/value-objects';
import {
  BOOK_FILE,
  CHAPTER_FILE,
  CHAPTER_MARK,
  GRAMMAR_EXTENSION,
  GRAMMARS_FOLDER,
  readGrammarName,
} from '../../domain/book/value-objects';
import { layerOrder } from '../../domain/chapter/value-objects';
import { BookFileTooLargeError, MAX_BOOK_FILE_BYTES } from './errors';

// Why: a parser's module is generated and larger than any text,
// up to several megabytes for the largest languages.
/** The most bytes a grammar of a book may hold; a larger one is read as a path alone. */
const MAX_GRAMMAR_BYTES = 10_485_760;

const inLayer = new RegExp(`^(?:${layerOrder.join('|')})(?:/|$)`);
const inGrammars = new RegExp(`^${GRAMMARS_FOLDER}(?:/|$)`);
const chapterFolder = new RegExp(`^[^/]+(?:/${CHAPTER_MARK}[^/]+)?$`);

// Why: a book may lie at the top of its repository, whose other files are its package's,
// of any size and kind, so only the book's own parts are read;
// a chapter's record in another folder at the top tells a layer whose name is misspelled.
const checkIsBookPart = (path: string): boolean =>
  path === BOOK_FILE || inLayer.test(path) || path.endsWith(`/${CHAPTER_FILE}`);

// Why: a grammar is no text, so one laid in a layer, where none belongs, is given with the others
// for the check to name.
const checkIsGrammarPart = (path: string): boolean =>
  inGrammars.test(path) || (inLayer.test(path) && path.endsWith(GRAMMAR_EXTENSION));

// Why: a text holding a NUL byte is a binary file, which no book copies.
const NUL = '\0';

// Why: a book may lie at the top of its repository,
// beside git's own folder and the packages installed there, which are none of its files.
const checkIsPackagePart = (path: string): boolean =>
  path === 'node_modules' || path.startsWith('.');

const checkMayHoldPart = (path: string): boolean =>
  path !== BOOK_FILE &&
  !checkIsPackagePart(path) &&
  (inLayer.test(path) || inGrammars.test(path) || chapterFolder.test(path));

// Why: Bun's recursive `readdirSync` descends into a linked folder,
// so the walk is by hand and stops at each link.
const listFiles = (book: string, folder = ''): readonly string[] =>
  readdirSync(join(book, folder), {
    withFileTypes: true,
  }).flatMap((entry) => {
    const path = `${folder}${entry.name}`;

    if (!entry.isDirectory()) {
      return [
        path,
      ];
    }

    // Stryker disable next-line ArrayDeclaration: the mutant's path is no part of a book
    return checkMayHoldPart(path) ? listFiles(book, `${path}/`) : [];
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

const checkIsFile = (path: string): boolean => lstatSync(path).isFile();

// Why: only a file is a text of the book's, so a link reads as none; the size is read before any byte is.
const readText = (path: string): string | undefined => {
  if (!checkIsFile(path)) {
    return;
  }

  using file = holdDescriptor(openSync(path, 'r'));

  if (fstatSync(file.descriptor).size > MAX_BOOK_FILE_BYTES) {
    throw new BookFileTooLargeError(path);
  }

  const text = readFileSync(file.descriptor, 'utf8');

  return text.includes(NUL) ? undefined : text;
};

// Why: only a check of the book needs its grammars,
// so one that is no file or too large fails no other reading of it.
const readGrammar = (path: string): Uint8Array | undefined => {
  if (!checkIsFile(path)) {
    return;
  }

  using file = holdDescriptor(openSync(path, 'r'));

  return fstatSync(file.descriptor).size > MAX_GRAMMAR_BYTES
    ? undefined
    : readFileSync(file.descriptor);
};

/**
 * Reads the book that lies in a folder on disk, a link to one included, into its files:
 * each path from the folder, with `/` between its parts,
 * and its text, what is no file or is binary left out;
 * and every file in `grammars/` and `.wasm` in a layer by its path,
 * with its bytes where it is a grammar in its place, no larger than `MAX_GRAMMAR_BYTES`.
 * Of what else lies in the folder it reads only a chapter's record,
 * and nothing in `node_modules` or a folder whose name starts with a dot at its top.
 * It names the book by the name it is given, and reads none where no folder lies.
 *
 * @throws {BookFileTooLargeError} when a text of the book holds more than `MAX_BOOK_FILE_BYTES`
 */
const readBookFolder = (folder: string, name: string): BookFiles | undefined => {
  if (!existsSync(folder) || !statSync(folder).isDirectory()) {
    return;
  }

  const paths = listFiles(folder).toSorted();
  const texts = paths.filter((path) => checkIsBookPart(path) && !checkIsGrammarPart(path));

  return {
    files: texts.flatMap((path) => {
      const text = readText(join(folder, path));

      return text === undefined
        ? []
        : [
            {
              path,
              text,
            },
          ];
    }),
    grammars: paths.filter(checkIsGrammarPart).map((path) => ({
      path,
      wasm: readGrammarName(path) === undefined ? undefined : readGrammar(join(folder, path)),
    })),
    name,
  };
};

export { MAX_GRAMMAR_BYTES, readBookFolder };
