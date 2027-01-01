import type {
  BookFiles,
  CheckFindings,
  DeclarationAndLibrary,
  Finding,
} from '@droneey/constitution-model';
import { LawFamily } from '@droneey/constitution-model';

import { BookSearch } from '../../../../domain/books/value-objects';
import type { UnitText } from '../../../../domain/declarations/value-objects';
import { DeclarationFiles } from '../../../../domain/declarations/value-objects';
import type { AbsentBook } from '../../../../domain/shared/value-objects';
import { ProjectPath } from '../../../../domain/shared/value-objects';
import { findBookById, findBookByPath, findBooks } from './find-books';
import type { Reading } from './reading.types';

interface UnitSearch {
  readonly declaration: DeclarationAndLibrary['declaration'];
  readonly unit: ProjectPath;
}

interface UnitLibrary {
  readonly absent: readonly string[];
  readonly books: readonly BookFiles[];
}

// Why: a unit's books are found by the paths its `books` names, in its own folder alone,
// and by the ids its books require, among its own books and those the program ships,
// so no unit reads a book from another's folder.
// Each book found may require more, so the search goes on until it finds no other.
// A path that holds no book is left to the model's check, which names it as the unit wrote it.
const readUnitLibrary = (
  reading: Reading,
  { declaration, unit }: UnitSearch,
  search: BookSearch = BookSearch.empty,
): UnitLibrary => {
  const missing = reading.dependencies.modelQueries.listMissingBooks({
    declaration,
    library: search.books,
  });
  const ids = BookSearch.listUnasked(search, missing.ids);
  const paths = BookSearch.listUnasked(search, missing.paths);
  const found = new Map([
    ...findBooks(paths, (path) => findBookByPath(reading, unit, path)),
    ...findBooks(ids, (id) => findBookById(reading, unit, id)),
  ]);

  return found.size === 0
    ? {
        absent: missing.ids,
        books: search.books,
      }
    : readUnitLibrary(
        reading,
        {
          declaration,
          unit,
        },
        BookSearch.add(search, found, [
          ...paths,
          ...ids,
        ]),
      );
};

interface UnitRead {
  readonly absent: readonly AbsentBook[];
  readonly books: readonly BookFiles[];
  readonly checked: CheckFindings;
}

const checkIsOfForm = ({ family }: Finding): boolean => family === LawFamily.Records;

const readUnit = (reading: Reading, { folder, text }: UnitText): UnitRead => {
  const declaration = DeclarationFiles.buildDeclaration({
    folder,
    text,
  });
  const { absent, books } = readUnitLibrary(reading, {
    declaration,
    unit: ProjectPath.require(folder),
  });
  const { findings, notes } = reading.dependencies.modelQueries.checkDeclaration({
    declaration,
    library: books,
  });

  return {
    absent: absent.map((book) => ({
      book,
      declaration: declaration.name,
    })),
    books,
    // Why: a missing book may hold what the rest does not find,
    // so beside it only the declaration's own form is judged.
    checked: {
      findings: absent.length > 0 ? findings.filter(checkIsOfForm) : findings,
      notes,
    },
  };
};

export { readUnit };
