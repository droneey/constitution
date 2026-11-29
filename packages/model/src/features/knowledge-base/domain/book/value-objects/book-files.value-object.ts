import type { RuleFileParts } from '../../rule/value-objects';
import type { BookFileAt, BookTree } from './book-tree.value-object';

/** A file of a book: its path from the book's top and its text. */
interface BookFile {
  readonly path: string;
  readonly text: string;
}

/** A book's files: its folder's name and each file's path from the book's top, with its text. */
interface BookFiles {
  readonly files: readonly BookFile[];
  readonly name: string;
}

interface CutRule {
  readonly file: BookFileAt;
  readonly parts: RuleFileParts;
}

interface BookDraft {
  readonly decoding: readonly BookFile[];
  readonly rules: readonly CutRule[];
  readonly texts: ReadonlyMap<string, string>;
  readonly tree: BookTree;
}

export type { BookDraft, BookFile, BookFiles, CutRule };
