import type { BookFiles } from '@droneey/constitution-model';

// Why: the books released with the program lie beside it, in no project,
// so they are asked for by id alone.
interface ShippedBooks {
  /**
   * @throws {FileTooLargeError} when a file of the book is over the model's bound for it,
   * named by its whole path, since it lies in no project
   */
  readonly findBook: (id: string) => BookFiles | undefined;
}

export type { ShippedBooks };
