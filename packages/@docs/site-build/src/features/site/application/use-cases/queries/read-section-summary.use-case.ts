import type { RepositoryReaderPort } from '../../contracts';

interface ReadSectionSummaryPorts {
  readonly repositoryReader: RepositoryReaderPort;
}

type ReadSectionSummaryUseCase = (title: string) => string | undefined;

const createReadSectionSummary =
  ({ repositoryReader }: ReadSectionSummaryPorts): ReadSectionSummaryUseCase =>
  (title: string) =>
    repositoryReader.readSectionSummary(title);

export type { ReadSectionSummaryUseCase };
export { createReadSectionSummary };
