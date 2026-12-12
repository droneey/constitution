import type { BookId, Requirement } from '../../shelf/value-objects';

/**
 * A book's own record: its id where `book.yaml` names one, and the books and slices it requires.
 */
interface BookRecord {
  readonly id: BookId | undefined;
  readonly requires: readonly Requirement[];
}

export type { BookRecord };
