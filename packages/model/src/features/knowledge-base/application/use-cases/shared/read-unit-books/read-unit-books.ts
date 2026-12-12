import type { BookFiles, ReadBook } from '../../../../domain/book/value-objects';
import type { FoundBook } from '../../../../domain/declaration/services';
import { resolveBookPaths } from '../../../../domain/declaration/services';
import type { DeclarationRecord } from '../../../../domain/declaration/value-objects';
import type { ReadingDependencies } from '../../queries/read-book';
import { createReadBook } from '../../queries/read-book';

interface UnitBooks {
  readonly found: readonly FoundBook[];
  readonly library: readonly ReadBook[];
  readonly record: DeclarationRecord;
}

// Why: a declaration names a book by its path, while the books join by their `book.yaml` ids,
// so each path is read as the id of the book of the unit's library found at it
// before any book is joined.
const createReadUnitBooks =
  (ports: ReadingDependencies) =>
  (record: DeclarationRecord, library: readonly BookFiles[]): UnitBooks => {
    const read = library.map((files) => ({
      name: files.name,
      read: createReadBook(ports)(files),
    }));
    const found = read.map(({ name, read: book }) => ({
      id: book.book?.id,
      name,
    }));

    return {
      found,
      library: read.map(({ read: book }) => book),
      record: resolveBookPaths(record, found),
    };
  };

export type { UnitBooks };
export { createReadUnitBooks };
