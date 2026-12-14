import type { BookTerm } from '../../../domain/page/types';
import type { BookReaderPort } from '../../contracts';

interface ListBookTermsPorts {
  readonly bookReader: BookReaderPort;
}

/** @throws {SourceError} when the standard book is absent, or reading it finds any breach */
type ListBookTermsUseCase = () => readonly BookTerm[];

const createListBookTerms =
  ({ bookReader }: ListBookTermsPorts): ListBookTermsUseCase =>
  () =>
    bookReader.listTerms();

export type { ListBookTermsUseCase };
export { createListBookTerms };
