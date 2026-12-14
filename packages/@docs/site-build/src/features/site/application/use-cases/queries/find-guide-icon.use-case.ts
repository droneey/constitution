import type { AbsolutePath } from '../../../domain/source/value-objects';
import type { RepositoryReaderPort } from '../../contracts';

interface FindGuideIconPorts {
  readonly repositoryReader: RepositoryReaderPort;
}

type FindGuideIconUseCase = (file: AbsolutePath) => string | undefined;

const createFindGuideIcon =
  ({ repositoryReader }: FindGuideIconPorts): FindGuideIconUseCase =>
  (file: AbsolutePath) =>
    repositoryReader.findGuideIcon(file);

export type { FindGuideIconUseCase };
export { createFindGuideIcon };
