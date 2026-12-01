import type { BookFiles } from '@droneey/constitution-model';

import { ProjectPath } from '../../shared/value-objects';

// Why: a unit's own book comes before a vendored one of its name, both in the unit's own folder.
const BOOK_FOLDERS = [
  '.droneey/constitution/books',
  '.droneey/constitution/vendor/books',
] as const;

interface BookSearch {
  readonly asked: ReadonlySet<string>;
  readonly books: readonly BookFiles[];
}

interface BooksAsked {
  readonly found: ReadonlyMap<string, BookFiles>;
  readonly missing: readonly string[];
}

// Why: a name asked for twice is one no folder holds under that name.
const listAbsent = (search: BookSearch, { found, missing }: BooksAsked): readonly string[] =>
  missing.filter((name) => !found.has(name) || search.asked.has(name));

const add = (
  search: BookSearch,
  found: ReadonlyMap<string, BookFiles>,
  asked: readonly string[],
): BookSearch => ({
  asked: new Set([
    ...search.asked,
    ...asked,
  ]),
  books: [
    ...search.books,
    ...found.values(),
  ],
});

const BookSearch = {
  add,
  empty: {
    asked: new Set<string>(),
    books: [],
  } satisfies BookSearch,
  listIdFolders: (unit: ProjectPath, id: string): readonly ProjectPath[] =>
    BOOK_FOLDERS.map((folder) => ProjectPath.requireIn(unit, `${folder}/${id}`)),
  listAbsent,
  readPathFolder: (unit: ProjectPath, path: string): ProjectPath =>
    ProjectPath.requireIn(unit, path),
};

export { BookSearch };
