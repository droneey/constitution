import type { PageAddress } from '../../../../domain/page/value-objects';
import type { SiteExportPort } from '../../../contracts';

export type FindPageMarkdown = (
  address: PageAddress,
  signal: AbortSignal,
) => Promise<string | undefined>;

export const createFindPageMarkdown =
  (site: SiteExportPort): FindPageMarkdown =>
  (address: PageAddress, signal: AbortSignal): Promise<string | undefined> =>
    site.findMarkdown(address, signal);
