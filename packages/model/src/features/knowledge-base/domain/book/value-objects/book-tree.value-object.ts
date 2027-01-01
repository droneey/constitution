import type { Layer } from '../../chapter/value-objects';
import type { Finding } from '../../finding/value-objects';
import { checkIsPresetFile } from '../../preset/value-objects';
import type { Place } from '../../record/value-objects';
import { requireGroup } from '../../shared/utils';
import type { ChapterId } from '../../shelf/value-objects';

const CHAPTER_MARK = '@';
const CHAPTER_FILE = 'chapter.yaml';
/** The file at a book's top that holds its record; a folder without one holds no book. */
const BOOK_FILE = 'book.yaml';
const RULES_FOLDER = 'rules';
const RULE_EXTENSION = '.md';
const GRAMMARS_FOLDER = 'grammars';
const GRAMMAR_EXTENSION = '.wasm';

// Why: a grammar is named as its parser is, whose name may hold an underscore (`c_sharp`).
const grammarFile = new RegExp(
  `^${GRAMMARS_FOLDER}/(?<name>[a-z0-9][a-z0-9_-]*)${RegExp.escape(GRAMMAR_EXTENSION)}$`,
);

const readGrammarName = (path: string): string | undefined => {
  const match = grammarFile.exec(path);

  return match === null ? undefined : requireGroup(match, 'name');
};

enum FileRole {
  Book = 'book',
  Chapter = 'chapter',
  Markers = 'markers',
  Preset = 'preset',
  Rule = 'rule',
  Vocabulary = 'vocabulary',
}

const placeFiles: ReadonlyMap<string, FileRole> = new Map([
  [
    'vocabulary.yaml',
    FileRole.Vocabulary,
  ],
  [
    'markers.yaml',
    FileRole.Markers,
  ],
]);

interface BookFileAt {
  readonly path: string;
  readonly place: Place;
  readonly role: FileRole;
}

enum FileReading {
  Cut = 'cut',
  Decode = 'decode',
  Keep = 'keep',
}

const BookFileAt = {
  getReading: (file: BookFileAt): FileReading => {
    if (file.role === FileRole.Rule) {
      return FileReading.Cut;
    }

    return file.role === FileRole.Preset && !checkIsPresetFile(file.path)
      ? FileReading.Keep
      : FileReading.Decode;
  },
};

interface ChapterFolder {
  readonly folder: string;
  readonly layer: Layer;
  readonly parent: ChapterId | undefined;
}

interface BookTree {
  readonly chapters: ReadonlyMap<ChapterId, ChapterFolder>;
  readonly files: readonly BookFileAt[];
  readonly findings: readonly Finding[];
}

export type { BookTree, ChapterFolder };
export {
  BOOK_FILE,
  BookFileAt,
  CHAPTER_FILE,
  CHAPTER_MARK,
  FileReading,
  FileRole,
  GRAMMAR_EXTENSION,
  GRAMMARS_FOLDER,
  placeFiles,
  RULE_EXTENSION,
  RULES_FOLDER,
  readGrammarName,
};
