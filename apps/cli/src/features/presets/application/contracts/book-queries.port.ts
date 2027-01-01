import type { BookAndLibrary, BookCheck } from '@droneey/constitution-model';

// Why: a book's check runs its markers on the model's parsers,
// which no other question needs, so it is asked apart and they are loaded for it alone.
interface BookQueries {
  readonly checkBook: (input: BookAndLibrary) => BookCheck;
}

export type { BookQueries };
