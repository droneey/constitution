import type { BookFiles } from '@droneey/constitution-model';
import { BOOK_FILE } from '@droneey/constitution-model';

import { ProjectPath } from '../../shared/value-objects';

const OWN_BOOKS = '.droneey/constitution/books';

interface BookPlace {
  readonly folder: ProjectPath;
  readonly name: string;
  readonly record: ProjectPath;
}

interface BookSearch {
  readonly asked: ReadonlySet<string>;
  readonly books: readonly BookFiles[];
}

const listUnasked = (search: BookSearch, names: readonly string[]): readonly string[] =>
  names.filter((name) => !search.asked.has(name));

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

const buildPlace = (folder: ProjectPath, name: string): BookPlace => ({
  folder,
  name,
  record: ProjectPath.requireIn(folder, BOOK_FILE),
});

const BookSearch = {
  add,
  empty: {
    asked: new Set<string>(),
    books: [],
  } satisfies BookSearch,
  buildIdPlace: (unit: ProjectPath, id: string): BookPlace =>
    buildPlace(ProjectPath.requireIn(unit, `${OWN_BOOKS}/${id}`), id),
  buildPathPlace: (unit: ProjectPath, path: string): BookPlace =>
    buildPlace(ProjectPath.requireIn(unit, path), path),
  listUnasked,
};

export type { BookPlace };
export { BookSearch };
