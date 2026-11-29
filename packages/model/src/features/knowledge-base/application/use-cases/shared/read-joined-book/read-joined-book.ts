import type { BookFiles } from '../../../../domain/book/value-objects';
import type { JoinedBook } from '../../../../domain/library/value-objects';
import { joinRequiredBooks } from '../../../../domain/library/value-objects';
import type { ReadingDependencies } from '../../queries/read-book';
import { createReadBook } from '../../queries/read-book';

/** A book to read, and the books it may require, each found by its id. */
interface BookAndLibrary {
  readonly book: BookFiles;
  readonly library: readonly BookFiles[];
}

const createReadJoinedBook =
  (ports: ReadingDependencies) =>
  (input: BookAndLibrary): JoinedBook => {
    const readBook = createReadBook(ports);

    return joinRequiredBooks(readBook(input.book), input.library.map(readBook));
  };

export type { BookAndLibrary };
export { createReadJoinedBook };
