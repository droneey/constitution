import type { ReadBook } from '../../book/value-objects';
import type { Contents } from '../../contents/value-objects';
import { BookValues, createBookContents } from '../../contents/value-objects';
import { RecordField } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { joinRequiredBooks } from '../../library/value-objects';
import { compareCodePoints } from '../../shared/utils';
import type { BookId } from '../../shelf/value-objects';
import { BookItem } from '../../shelf/value-objects';
import type { DeclarationRecord } from '../value-objects';

interface DeclaredBooks {
  readonly contents: Contents;
  readonly findings: readonly Finding[];
  readonly read: ReadBook;
}

const createBookOfListedBooks = (record: DeclarationRecord): ReadBook => {
  const nothing: readonly never[] = [];

  return {
    book: {
      id: undefined,
      requires: BookItem.listRequirements(record.books),
    },
    chapters: nothing,
    concepts: nothing,
    // Stryker disable next-line ObjectLiteral: joinRequiredBooks gives the joined book a context of its own
    context: {
      books: nothing,
      chapters: new Set(),
      rules: nothing,
      settings: nothing,
    },
    factTypes: nothing,
    findings: nothing,
    markers: nothing,
    parameters: nothing,
    places: nothing,
    presets: {
      bases: nothing,
      entries: nothing,
      uncopied: nothing,
    },
    rules: nothing,
  };
};

const readDeclaredBooks = (
  record: DeclarationRecord,
  library: readonly ReadBook[],
): DeclaredBooks => {
  const joined = joinRequiredBooks(createBookOfListedBooks(record), library);
  const values = BookValues.create(joined.read);

  return {
    contents: {
      ...createBookContents(joined.read, {
        references: [],
        values,
      }),
      settings: BookValues.listSetters(joined.read.context.settings),
    },
    // Why: a path still in the record after its paths are resolved names no book of the library.
    findings: [
      ...record.books.filter(BookItem.checkIsPath),
      ...joined.missing,
    ].map((listed) =>
      createFinding(LawFamily.Names, FindingCode.NamesNothing, {
        detail: [
          'declaration',
          RecordField.Books,
          BookItem.write(listed),
        ],
        subject: record.name,
      }),
    ),
    read: joined.read,
  };
};

interface FoundBook {
  readonly id: BookId | undefined;
  readonly name: string;
}

// Why: the books join by their `book.yaml` ids,
// so a path is read as the id of the book found at it; one found at no path stays a path,
// which names nothing.
const resolveBookPaths = (
  record: DeclarationRecord,
  found: readonly FoundBook[],
): DeclarationRecord => ({
  ...record,
  books: record.books.map((listed) => {
    const id = BookItem.checkIsPath(listed)
      ? found.find(({ name }) => name === listed.path)?.id
      : undefined;

    return id === undefined
      ? listed
      : {
          book: id,
          slice: listed.slice,
        };
  }),
});

// Why: one id at two folders of a unit leaves which book joins to the library's order,
// so the unit is refused.
const listBooksFoundTwice = (
  record: DeclarationRecord,
  found: readonly FoundBook[],
): readonly Finding[] => {
  const names = new Map<BookId, ReadonlySet<string>>();

  for (const { id, name } of found) {
    if (id !== undefined) {
      names.set(
        id,
        new Set([
          ...(names.get(id) ?? []),
          name,
        ]),
      );
    }
  }

  return [
    ...names,
  ].flatMap(([id, each]) =>
    each.size < 2
      ? []
      : [
          createFinding(LawFamily.Books, FindingCode.BookFoundTwice, {
            detail: [
              id,
              ...[
                ...each,
              ].sort(compareCodePoints),
            ],
            subject: record.name,
          }),
        ],
  );
};

const listAbsentBooks = (
  record: DeclarationRecord,
  library: readonly ReadBook[],
): readonly BookId[] => joinRequiredBooks(createBookOfListedBooks(record), library).absent;

export type { FoundBook };
export { listAbsentBooks, listBooksFoundTwice, readDeclaredBooks, resolveBookPaths };
