import type { Page } from '../../../domain/page/entities';
import type { Navigation, PageReaderPort } from '../page-reader.port';

interface PageReaderFakeInput {
  readonly navigation: Navigation;
  readonly pages: readonly Page[];
}

interface PageReaderFake extends PageReaderPort {
  readonly signals: AbortSignal[];
}

export const createPageReaderFake = ({
  navigation,
  pages,
}: PageReaderFakeInput): PageReaderFake => {
  const signals: AbortSignal[] = [];

  return {
    find: (address, signal): Promise<Page | undefined> => {
      signals.push(signal);

      return Promise.resolve(pages.find((page) => page.address === address));
    },
    readNavigation: (signal): Promise<Navigation> => {
      signals.push(signal);

      return Promise.resolve(navigation);
    },
    signals,
  };
};
