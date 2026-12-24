import { createPagesFixture } from '../../../__tests__/content.fixtures';
import type { Page } from '../../../domain/page/entities';
import type { SiteExportPort } from '../site-export.port';

interface SiteExportFake extends SiteExportPort {
  readonly signals: AbortSignal[];
}

const formatMarkdown = (page: Page): string => `# ${page.title}\n\n${page.description}`;

export const createSiteExportFake = (): SiteExportFake => {
  const pages = createPagesFixture();
  const signals: AbortSignal[] = [];
  const recordAndAnswer = <TValue>(signal: AbortSignal, read: TValue): Promise<TValue> => {
    signals.push(signal);

    return Promise.resolve(read);
  };

  return {
    findMarkdown: (address, signal): Promise<string | undefined> => {
      const page = pages.find((candidate) => candidate.address === address);

      return recordAndAnswer(signal, page === undefined ? undefined : formatMarkdown(page));
    },
    listPages: (signal): Promise<readonly Page[]> => recordAndAnswer(signal, pages),
    readLlmsIndex: (signal): Promise<string> =>
      recordAndAnswer(signal, pages.map((page) => `- ${page.title}`).join('\n')),
    readLlmsText: (signal): Promise<string> =>
      recordAndAnswer(signal, pages.map(formatMarkdown).join('\n\n')),
    readSearchIndex: (signal): Promise<string> =>
      recordAndAnswer(
        signal,
        JSON.stringify({
          type: 'advanced',
        }),
      ),
    signals,
  };
};
