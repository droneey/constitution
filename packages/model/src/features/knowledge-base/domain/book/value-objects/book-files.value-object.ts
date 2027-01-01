import type { RuleFileParts } from '../../rule/value-objects';
import type { BookFileAt, BookTree } from './book-tree.value-object';

/** A file of a book, its path from the book's top. */
interface BookFile {
  readonly path: string;
  readonly text: string;
}

/**
 * A file in a book's `grammars/`, or a `.wasm` laid in a layer:
 * its path from the book's top, and its bytes,
 * none where it is no grammar, one out of its place, or one that could not be read.
 */
interface BookGrammar {
  readonly path: string;
  readonly wasm: Uint8Array | undefined;
}

/**
 * A book's files: its folder's name, each file's path from the book's top, with its text,
 * and the grammars it brings.
 */
interface BookFiles {
  readonly files: readonly BookFile[];
  readonly grammars: readonly BookGrammar[];
  readonly name: string;
}

interface CutRule {
  readonly file: BookFileAt;
  readonly parts: RuleFileParts;
}

interface BookDraft {
  readonly decoding: readonly BookFile[];
  readonly grammars: readonly BookGrammar[];
  readonly rules: readonly CutRule[];
  readonly texts: ReadonlyMap<string, string>;
  readonly tree: BookTree;
}

export type { BookDraft, BookFile, BookFiles, BookGrammar, CutRule };
