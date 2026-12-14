import type { AbsolutePath } from '../../../domain/source/value-objects';
import type { RepositoryReaderPort } from '../../contracts';

interface ResolveRepositoryLinkPorts {
  readonly repositoryReader: RepositoryReaderPort;
}

type ResolveRepositoryLinkUseCase = (from: AbsolutePath, url: string) => string | undefined;

const createResolveRepositoryLink =
  ({ repositoryReader }: ResolveRepositoryLinkPorts): ResolveRepositoryLinkUseCase =>
  (from: AbsolutePath, url: string) =>
    repositoryReader.resolveLink(from, url);

export type { ResolveRepositoryLinkUseCase };
export { createResolveRepositoryLink };
