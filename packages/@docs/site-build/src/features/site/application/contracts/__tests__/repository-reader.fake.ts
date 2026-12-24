import { emptyLayoutFixture } from '../../../__tests__/site.fixtures';
import type { SiteLayout } from '../../../domain/layout/types';
import type { RepositoryReaderPort } from '../repository-reader.port';

type Entries = Readonly<Record<string, string>>;

interface RepositoryFake {
  readonly descriptions?: Entries;
  readonly documentIcons?: Entries;
  readonly guideIcons?: Entries;
  readonly layout?: SiteLayout;
  readonly links?: Entries;
  readonly markdowns?: Entries;
  readonly release?: string;
  readonly summaries?: Entries;
  readonly tagline?: string;
}

const find = (entries: Entries | undefined, key: string): string | undefined =>
  new Map(Object.entries(entries ?? {})).get(key);

export const createRepositoryReaderFake = (repository: RepositoryFake): RepositoryReaderPort => ({
  findDocumentIcon: (file) => find(repository.documentIcons, file),
  findGuideIcon: (file) => find(repository.guideIcons, file),
  readEntryDescription: (page) => find(repository.descriptions, page),
  readLayout: () => repository.layout ?? emptyLayoutFixture,
  readMarkdown: (file) => find(repository.markdowns, file),
  readRelease: () => repository.release ?? '0.0.0',
  readSectionSummary: (title) => find(repository.summaries, title),
  readTagline: () => repository.tagline ?? '',
  resolveLink: (_from, url) => find(repository.links, url),
});
