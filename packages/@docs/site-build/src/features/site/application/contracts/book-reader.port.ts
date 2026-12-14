import type { BookPage, BookTerm } from '../../domain/page/types';

interface BookReaderPort {
  /** @throws {SourceError} when the standard book is absent, or reading it finds any breach */
  readonly listPages: () => readonly BookPage[];
  /** @throws {SourceError} when the standard book is absent, or reading it finds any breach */
  readonly listTerms: () => readonly BookTerm[];
}

export type { BookReaderPort };
