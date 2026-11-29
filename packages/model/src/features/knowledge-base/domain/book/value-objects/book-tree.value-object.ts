import type { Layer } from '../../chapter/value-objects';
import type { Finding } from '../../finding/value-objects';
import { checkIsPresetFile } from '../../preset/value-objects';
import type { Place } from '../../record/value-objects';
import type { ChapterId } from '../../shelf/value-objects';

const CHAPTER_MARK = '@';
const SLICE_MARK = '_';
const CHAPTER_FILE = 'chapter.yaml';
const BOOK_FILE = 'book.yaml';
const RULES_FOLDER = 'rules';
const RULE_EXTENSION = '.md';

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
  placeFiles,
  RULE_EXTENSION,
  RULES_FOLDER,
  SLICE_MARK,
};
