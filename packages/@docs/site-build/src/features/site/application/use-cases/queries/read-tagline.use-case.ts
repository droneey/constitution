import type { RepositoryReaderPort } from '../../contracts';

interface ReadTaglinePorts {
  readonly repositoryReader: RepositoryReaderPort;
}

/** @throws {SourceError} when the brand holds no tagline */
type ReadTaglineUseCase = () => string;

const createReadTagline =
  ({ repositoryReader }: ReadTaglinePorts): ReadTaglineUseCase =>
  () =>
    repositoryReader.readTagline();

export type { ReadTaglineUseCase };
export { createReadTagline };
