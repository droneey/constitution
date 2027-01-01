import type { BookFiles } from '@droneey/constitution-model';

import type { BookPlace } from '../../../../domain/books/value-objects';
import { BookSearch } from '../../../../domain/books/value-objects';
import { PathKind } from '../../../../domain/generation/value-objects';
import type { ProjectPath } from '../../../../domain/shared/value-objects';
import type { Reading } from './reading.types';

const findBooks = (
  names: readonly string[],
  findBook: (name: string) => BookFiles | undefined,
): ReadonlyMap<string, BookFiles> =>
  new Map(
    names.flatMap((name) => {
      const book = findBook(name);

      return book === undefined
        ? []
        : [
            [
              name,
              book,
            ],
          ];
    }),
  );

// Why: git lists a file until its removal is staged, and a folder may be left with no book in it,
// so a book is looked for by its record before anything else its folder holds is read.
const findBookAt = (
  { dependencies: { projectFiles }, project }: Reading,
  { folder, name, record }: BookPlace,
): BookFiles | undefined =>
  projectFiles.inspect(project, record).kind === PathKind.Absent
    ? undefined
    : projectFiles.findBook(project, folder, name);

// Why: a unit's own book of an id comes before the shipped one, so a project can hold its own copy.
const findBookById = (reading: Reading, unit: ProjectPath, id: string): BookFiles | undefined =>
  findBookAt(reading, BookSearch.buildIdPlace(unit, id)) ??
  reading.dependencies.shippedBooks.findBook(id);

const findBookByPath = (reading: Reading, unit: ProjectPath, path: string): BookFiles | undefined =>
  findBookAt(reading, BookSearch.buildPathPlace(unit, path));

export { findBookAt, findBookById, findBookByPath, findBooks };
