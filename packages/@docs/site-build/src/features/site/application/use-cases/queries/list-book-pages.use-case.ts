import type { BookPage } from '../../../domain/page/types';
import type { BookReaderPort } from '../../contracts';

interface ListBookPagesPorts {
  readonly bookReader: BookReaderPort;
}

/** @throws {SourceError} when the standard book is absent, or reading it finds any breach */
type ListBookPagesUseCase = () => readonly BookPage[];

const createListBookPages =
  ({ bookReader }: ListBookPagesPorts): ListBookPagesUseCase =>
  () =>
    bookReader.listPages();

export type { ListBookPagesUseCase };
export { createListBookPages };
