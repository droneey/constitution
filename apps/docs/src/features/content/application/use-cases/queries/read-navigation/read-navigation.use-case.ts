import type { Navigation, PageReaderPort } from '../../../contracts';

/** @throws {ExportError} when the site serves no navigation in time, or none it can read */
export type ReadNavigation = (signal: AbortSignal) => Promise<Navigation>;

export const createReadNavigation =
  (pages: PageReaderPort): ReadNavigation =>
  (signal: AbortSignal): Promise<Navigation> =>
    pages.readNavigation(signal);
