import type { AbsolutePath } from '../../../domain/source/value-objects';
import type { RepositoryReaderPort } from '../../contracts';

interface FindDocumentIconPorts {
  readonly repositoryReader: RepositoryReaderPort;
}

type FindDocumentIconUseCase = (file: AbsolutePath) => string | undefined;

const createFindDocumentIcon =
  ({ repositoryReader }: FindDocumentIconPorts): FindDocumentIconUseCase =>
  (file: AbsolutePath) =>
    repositoryReader.findDocumentIcon(file);

export type { FindDocumentIconUseCase };
export { createFindDocumentIcon };
