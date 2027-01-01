import type { BookFiles, Finding, UnitDeclaration } from '@droneey/constitution-model';

import type { OwnBook } from '../../../../domain/books/value-objects';
import { BookSearch, OwnBooks } from '../../../../domain/books/value-objects';
import { DeclarationFiles } from '../../../../domain/declarations/value-objects';
import { ProjectPath, Refusal, RefusalCode } from '../../../../domain/shared/value-objects';
import type { BookQueries } from '../../../contracts';
import { catchLargeFile, Outcome, OutcomeStatus } from '../../shared/outcome';
import type { PresetsInput } from '../../shared/presets-input';
import type { Reading, ReadingDependencies } from '../../shared/read-units';
import { findBookAt, findBookByPath, findBooks, readUnits } from '../../shared/read-units';

interface CheckBooksDependencies extends ReadingDependencies {
  readonly bookQueries: BookQueries;
}

interface BooksReading extends Reading {
  readonly dependencies: CheckBooksDependencies;
}

interface OwnBookCheck {
  readonly book: string;
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
  // Why: a book that cannot be read whole, or lacks one it requires, hides no other's findings.
  readonly refusal: Refusal | undefined;
}

interface BooksCheck {
  readonly books: readonly OwnBookCheck[];
}

const ROOT_BOOK = '.';

const nameBook = (folder: ProjectPath): string => (folder === '' ? ROOT_BOOK : folder);

const skipLargeBook = (find: () => BookFiles | undefined): BookFiles | undefined =>
  catchLargeFile(find, () => undefined);

// Why: a book an own one requires is looked for by its id as it is checked,
// so of its unit's books only those listed by a path are read ahead.
// One that cannot be read is told by the check of the declaration that lists it.
const createReadListedBooks = (
  reading: Reading,
  declarations: readonly UnitDeclaration[],
): ((unit: ProjectPath) => readonly BookFiles[]) => {
  const read = new Map<ProjectPath, readonly BookFiles[]>();

  return (unit) =>
    read.getOrInsertComputed(unit, () =>
      declarations
        .filter(({ folder }) => ProjectPath.require(folder) === unit)
        .flatMap((each) => {
          const { paths } = reading.dependencies.modelQueries.listMissingBooks({
            declaration: DeclarationFiles.buildDeclaration(each),
            library: [],
          });

          return [
            ...findBooks(paths, (path) =>
              skipLargeBook(() => findBookByPath(reading, unit, path)),
            ).values(),
          ];
        }),
    );
};

type FindOwnBook = (id: string) => BookFiles | undefined;

interface OwnBookQuestion {
  readonly book: BookFiles;
  readonly findOwnBook: FindOwnBook;
  readonly search: BookSearch;
  readonly unit: ProjectPath;
}

const checkOwnBook = (reading: BooksReading, question: OwnBookQuestion): OwnBookCheck => {
  const { book, findOwnBook, search, unit } = question;
  const { bookQueries, modelQueries, shippedBooks } = reading.dependencies;
  const { absent, findings, notes } = bookQueries.checkBook({
    book,
    library: search.books,
  });
  // Why: a book the unit does not find may be another of the project's, which no unit lists.
  const found = findBooks(BookSearch.listUnasked(search, absent), (id) => {
    const near = findBookAt(reading, BookSearch.buildIdPlace(unit, id));

    return near !== undefined && modelQueries.readBookId(near) === id
      ? near
      : (shippedBooks.findBook(id) ?? findOwnBook(id));
  });

  return found.size === 0
    ? {
        book: book.name,
        findings,
        notes,
        refusal: Refusal.createForPaths(RefusalCode.BookNotFound, absent),
      }
    : checkOwnBook(reading, {
        ...question,
        search: BookSearch.add(search, found, absent),
      });
};

const checkBooks = (reading: BooksReading): Outcome<BooksCheck> => {
  const units = readUnits(reading);

  if (units.status !== OutcomeStatus.Done) {
    return units;
  }

  const { files, input } = units.value;
  const { modelQueries } = reading.dependencies;
  const own = OwnBooks.list({
    files,
    units: input.declarations.map(({ folder }) => ProjectPath.require(folder)),
  }).filter(
    ({ record }) =>
      !modelQueries.checkIsExcluded({
        declarations: input.declarations,
        path: record,
      }),
  );
  const readListedBooks = createReadListedBooks(reading, input.declarations);

  const readBook = ({ folder, record }: OwnBook): BookFiles | undefined =>
    findBookAt(reading, {
      folder,
      name: nameBook(folder),
      record,
    });

  // Why: of two books of one id the first by its path is taken, so every run takes the same.
  const findOwnBook: FindOwnBook = (id) =>
    own
      .values()
      .map((each) => skipLargeBook(() => readBook(each)))
      .find((book) => book !== undefined && modelQueries.readBookId(book) === id);

  const checkBook = (each: OwnBook): readonly OwnBookCheck[] => {
    const book = readBook(each);

    return book === undefined
      ? []
      : [
          checkOwnBook(reading, {
            book,
            findOwnBook,
            search: {
              asked: new Set(),
              books: readListedBooks(each.unit),
            },
            unit: each.unit,
          }),
        ];
  };

  return Outcome.createDone({
    books: own.flatMap((book) =>
      catchLargeFile(
        () => checkBook(book),
        (refusal) => [
          {
            book: nameBook(book.folder),
            findings: [],
            notes: [],
            refusal,
          },
        ],
      ),
    ),
  });
};

const createCheckBooks =
  (dependencies: CheckBooksDependencies) =>
  ({ project }: PresetsInput): Outcome<BooksCheck> =>
    Outcome.refuseLargeFiles(() =>
      checkBooks({
        dependencies,
        project,
      }),
    );

export type { BooksCheck, CheckBooksDependencies, OwnBookCheck };
export { createCheckBooks };
