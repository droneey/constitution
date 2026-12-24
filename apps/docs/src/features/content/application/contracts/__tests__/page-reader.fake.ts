import { createNavigationFixture, createPagesFixture } from '../../../__tests__/content.fixtures';
import type { Page } from '../../../domain/page/entities';
import type { Navigation, PageReaderPort } from '../page-reader.port';

interface PageReaderFake extends PageReaderPort {
  readonly signals: AbortSignal[];
}

export const createPageReaderFake = (): PageReaderFake => {
  const signals: AbortSignal[] = [];

  return {
    find: (address, signal): Promise<Page | undefined> => {
      signals.push(signal);

      return Promise.resolve(createPagesFixture().find((page) => page.address === address));
    },
    readNavigation: (signal): Promise<Navigation> => {
      signals.push(signal);

      return Promise.resolve(createNavigationFixture());
    },
    signals,
  };
};
