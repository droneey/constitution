import type { SiteLayout } from '../../../domain/layout/types';
import type { RepositoryReaderPort } from '../../contracts';

interface ReadSiteLayoutPorts {
  readonly repositoryReader: RepositoryReaderPort;
}

/** @throws {SourceError} when the README has no Documentation section */
type ReadSiteLayoutUseCase = () => SiteLayout;

const createReadSiteLayout =
  ({ repositoryReader }: ReadSiteLayoutPorts): ReadSiteLayoutUseCase =>
  () =>
    repositoryReader.readLayout();

export type { ReadSiteLayoutUseCase };
export { createReadSiteLayout };
