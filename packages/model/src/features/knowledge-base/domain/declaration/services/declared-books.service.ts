import type { ReadBook } from '../../book/value-objects';
import type { Contents } from '../../contents/value-objects';
import { BookValues, createBookContents } from '../../contents/value-objects';
import { RecordField } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../finding/value-objects';
import { joinRequiredBooks } from '../../library/value-objects';
import type { BookId } from '../../shelf/value-objects';
import { Requirement } from '../../shelf/value-objects';
import type { DeclarationRecord } from '../value-objects';

interface DeclaredBooks {
  readonly contents: Contents;
  readonly findings: readonly Finding[];
  readonly read: ReadBook;
}

// Why: a declaration's listing is a book that holds nothing but the books it lists.
const createListingBook = (record: DeclarationRecord): ReadBook => {
  const nothing: readonly never[] = [];

  return {
    book: {
      id: undefined,
      requires: record.books,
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
  const joined = joinRequiredBooks(createListingBook(record), library);
  const values = BookValues.create(joined.read);

  return {
    contents: {
      ...createBookContents(joined.read, {
        references: [],
        values,
      }),
      settings: BookValues.listSetters(joined.read.context.settings),
    },
    findings: joined.missing.map((requirement) =>
      createFinding(LawFamily.Names, FindingCode.NamesNothing, {
        detail: [
          'declaration',
          RecordField.Books,
          Requirement.write(requirement),
        ],
        subject: record.name,
      }),
    ),
    read: joined.read,
  };
};

/** The books a declaration lists, or that the books it reaches require, that the library lacks. */
const listAbsentBooks = (
  record: DeclarationRecord,
  library: readonly ReadBook[],
): readonly BookId[] => joinRequiredBooks(createListingBook(record), library).absent;

export { listAbsentBooks, readDeclaredBooks };
