import type { SiteExportPort } from '../../../contracts';

export type ReadLlmsText = (signal: AbortSignal) => Promise<string>;

export const createReadLlmsText =
  (site: SiteExportPort): ReadLlmsText =>
  (signal: AbortSignal): Promise<string> =>
    site.readLlmsText(signal);
