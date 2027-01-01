import { existsSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';

import type { BookFiles } from '@droneey/constitution-model';
import { BOOK_FILE } from '@droneey/constitution-model';

import type { ShippedBooks } from '../../application/contracts';
import { readDiskBook } from './disk-book.utils';

interface ProgramPlace {
  readonly entryFolder: string;
  readonly execPath: string;
  readonly isCompiled: boolean;
}

// Why: a release unpacks `books/` beside the `bin/` that holds the compiled program,
// which a link or a shim may start; run from its sources, in `apps/cli/src`,
// the program reads the books of its repository.
const findBooksFolder = ({ entryFolder, execPath, isCompiled }: ProgramPlace): string =>
  isCompiled
    ? join(dirname(realpathSync(execPath)), '..', 'books')
    : join(entryFolder, '..', '..', '..', 'packages');

const createShippedBooks = (place: ProgramPlace): ShippedBooks => {
  const folder = findBooksFolder(place);
  // Why: every unit that names a book by its id reads the one shipped copy,
  // so it is read from the disk once a run.
  const booksById = new Map<string, BookFiles | undefined>();

  // Why: run from its sources, the program has other packages beside its books.
  const readBook = (id: string): BookFiles | undefined =>
    existsSync(join(folder, id, BOOK_FILE))
      ? readDiskBook({
          folder: join(folder, id),
          name: id,
          writePath: (path) => path,
        })
      : undefined;

  return {
    findBook: (id): BookFiles | undefined => booksById.getOrInsertComputed(id, readBook),
  };
};

export type { ProgramPlace };
export { createShippedBooks };
