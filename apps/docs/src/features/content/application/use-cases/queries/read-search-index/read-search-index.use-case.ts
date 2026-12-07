import type { SiteExportPort } from '../../../contracts';

export type ReadSearchIndex = (signal: AbortSignal) => Promise<string>;

export const createReadSearchIndex =
  (site: SiteExportPort): ReadSearchIndex =>
  (signal: AbortSignal): Promise<string> =>
    site.readSearchIndex(signal);
