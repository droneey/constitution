import type { ReadBook } from '../../book/value-objects';
import { BookValues } from '../../contents/value-objects';
import { listBoundRules } from '../../declaration/services';
import type { DeclarationRecord } from '../../declaration/value-objects';
import { Declaration } from '../../declaration/value-objects';
import { joinRequiredBooks } from '../../library/value-objects';
import { UnitMarking } from '../../marker/services';
import { RecordId } from '../../record/value-objects';
import { checkIsRuleBound, createDeclaredSetterCheck } from '../../scope/services';
import { compareCodePoints } from '../../shared/utils';
import type { BookId } from '../../shelf/value-objects';
import { ChapterId } from '../../shelf/value-objects';
import type { UnitFolder } from '../../unit/value-objects';
import type { PresetBase, PresetEntry } from '../value-objects';
import { BOOK_PRESETS_FOLDER } from '../value-objects';
import { PresetBook } from './preset-book.service';

interface ProjectUnit {
  readonly folder: UnitFolder;
  readonly library: readonly ReadBook[];
  readonly record: DeclarationRecord | undefined;
}

interface ShelfBook {
  readonly id: BookId;
  readonly preset: PresetBook;
}

interface Writer {
  readonly book: ShelfBook;
  readonly conditions: ReadonlySet<string>;
  readonly entry: PresetEntry | undefined;
  readonly record: PresetBase | PresetEntry;
}

interface ApplyingUnit {
  readonly folder: UnitFolder;
  readonly reading: UnitMarking | undefined;
  readonly records: ReadonlySet<string>;
  readonly writers: readonly Writer[];
}

// Why: units read their books apart,
// so one book's record is the same in two units by its book
// and the place in its preset file it is written at, never by the object.
const writeRecordKey = (writer: Writer): string =>
  JSON.stringify([
    writer.book.id,
    writer.record.file,
  ]);

const listShelfBooks = (library: readonly ReadBook[]): readonly ShelfBook[] =>
  library.flatMap((read) => {
    const id = read.book?.id;
    const joined = joinRequiredBooks(read, library).read;

    return id === undefined
      ? []
      : [
          {
            id,
            preset: PresetBook.create(joined, BookValues.create(joined)),
          },
        ];
  });

const getChapterPath = (presetFile: string): string =>
  presetFile.slice(0, presetFile.lastIndexOf(`/${BOOK_PRESETS_FOLDER}/`));

const compareWriters = (a: Writer, b: Writer): number =>
  Number(a.entry !== undefined) - Number(b.entry !== undefined) ||
  compareCodePoints(getChapterPath(a.record.presetFile), getChapterPath(b.record.presetFile)) ||
  compareCodePoints(a.book.id, b.book.id) ||
  // Stryker disable next-line StringLiteral: a base is compared only with a base here, both with no rule
  compareCodePoints(a.entry?.rule ?? '', b.entry?.rule ?? '') ||
  compareCodePoints(a.record.presetFile, b.record.presetFile);

const readWriters = (
  record: DeclarationRecord,
  books: readonly ShelfBook[],
  library: readonly ReadBook[],
): {
  readonly reading: UnitMarking;
  readonly writers: readonly Writer[];
} => {
  const reading = UnitMarking.read(record, library);
  const { contents, declaration, held } = reading;
  const bound = new Set(listBoundRules(contents, declaration).map(({ rule }) => rule));
  const checkIsDeclared = createDeclaredSetterCheck(contents.shelf, declaration);
  const writers = books.flatMap((book) => {
    const { bases, entries } = book.preset.read.presets;

    return [
      ...bases
        .filter(
          (base) =>
            base.place.slice === undefined &&
            checkIsDeclared({
              book: book.id,
              chapter: base.place.chapter,
            }) &&
            !Declaration.checkIsAmong(declaration.offChapters, {
              book: book.id,
              chapter: base.place.chapter,
            }) &&
            ChapterId.readAll(base.with).every((chapter) => held.has(chapter)),
        )
        .map((base) => ({
          book,
          conditions: PresetBook.getBaseConditionChapters(book.preset, base),
          entry: undefined,
          record: base,
        })),
      ...entries
        .filter((entry) => {
          const rule = RecordId.qualify(entry.rule, book.id);

          return (
            bound.has(rule) &&
            checkIsRuleBound(contents.shelf, declaration, {
              id: rule,
              placed: PresetBook.placeEntry(book.preset, entry),
            })
          );
        })
        .map((entry) => ({
          book,
          conditions: new Set(
            ChapterId.readAll(PresetBook.getConditionChapters(book.preset, entry)),
          ),
          entry,
          record: entry,
        })),
    ];
  });

  return {
    reading,
    writers: writers.toSorted(compareWriters),
  };
};

const readApplyingUnit = (unit: ProjectUnit, books: readonly ShelfBook[]): ApplyingUnit => {
  const listed =
    unit.record === undefined
      ? {
          reading: undefined,
          writers: [],
        }
      : readWriters(unit.record, books, unit.library);

  return {
    folder: unit.folder,
    reading: listed.reading,
    records: new Set(listed.writers.map(writeRecordKey)),
    writers: listed.writers,
  };
};

export type { ApplyingUnit, ProjectUnit, Writer };
export { listShelfBooks, readApplyingUnit, writeRecordKey };
