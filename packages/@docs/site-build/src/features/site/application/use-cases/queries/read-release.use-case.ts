import type { RepositoryReaderPort } from '../../contracts';

interface ReadReleasePorts {
  readonly repositoryReader: RepositoryReaderPort;
}

/** @throws {SourceError} when the standard book's package names no release version */
type ReadReleaseUseCase = () => string;

const createReadRelease =
  ({ repositoryReader }: ReadReleasePorts): ReadReleaseUseCase =>
  () =>
    repositoryReader.readRelease();

export type { ReadReleaseUseCase };
export { createReadRelease };
