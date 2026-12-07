import type { Page } from '../../../../domain/page/entities';
import type { PageAddress } from '../../../../domain/page/value-objects';
import type { PageReaderPort } from '../../../contracts';

/** @throws {ExportError} when the site serves no list of its pages in time, or none it can read */
export type FindPage = (address: PageAddress, signal: AbortSignal) => Promise<Page | undefined>;

export const createFindPage =
  (pages: PageReaderPort): FindPage =>
  (address: PageAddress, signal: AbortSignal): Promise<Page | undefined> =>
    pages.find(address, signal);
