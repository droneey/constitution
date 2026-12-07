import type { Page } from '../../../../domain/page/entities';
import type { SiteExportPort } from '../../../contracts';

export type ListPages = (signal: AbortSignal) => Promise<readonly Page[]>;

export const createListPages =
  (site: SiteExportPort): ListPages =>
  (signal: AbortSignal): Promise<readonly Page[]> =>
    site.listPages(signal);
