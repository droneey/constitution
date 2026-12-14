import type { RepositoryReaderPort } from '../../contracts';

interface ReadEntryDescriptionPorts {
  readonly repositoryReader: RepositoryReaderPort;
}

/** @throws {SourceError} when the README has no Documentation section */
type ReadEntryDescriptionUseCase = (page: string) => string | undefined;

const createReadEntryDescription =
  ({ repositoryReader }: ReadEntryDescriptionPorts): ReadEntryDescriptionUseCase =>
  (page: string) =>
    repositoryReader.readEntryDescription(page);

export type { ReadEntryDescriptionUseCase };
export { createReadEntryDescription };
