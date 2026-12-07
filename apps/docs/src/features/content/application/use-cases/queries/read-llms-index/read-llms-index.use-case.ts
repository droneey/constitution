import type { SiteExportPort } from '../../../contracts';

export type ReadLlmsIndex = (signal: AbortSignal) => Promise<string>;

export const createReadLlmsIndex =
  (site: SiteExportPort): ReadLlmsIndex =>
  (signal: AbortSignal): Promise<string> =>
    site.readLlmsIndex(signal);
