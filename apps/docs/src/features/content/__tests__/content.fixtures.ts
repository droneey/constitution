import type { Navigation } from '../application/contracts';
import { NavigationEntryKind } from '../application/contracts';
import type { Page } from '../domain/page/entities';
import { PageAddress } from '../domain/page/value-objects';

export const parseAddress = (text: string): PageAddress => {
  const address = PageAddress.parse(text);

  if (address === undefined) {
    throw new RangeError(`no page address: ${text}`);
  }

  return address;
};

export const createPageFixture = (overrides: Partial<Page> = {}): Page => ({
  address: parseAddress('guides/write-a-book'),
  collection: 'guide',
  description: 'How a project adds blocks of its own.',
  path: 'guides/write-a-book.md',
  title: 'Write a book',
  ...overrides,
});

export const createOverviewFixture = (): Page =>
  createPageFixture({
    address: parseAddress(''),
    collection: 'overview',
    description: 'The rules a repository is built by.',
    path: 'README.md',
    title: 'Overview',
  });

export const createPagesFixture = (): readonly Page[] => [
  createOverviewFixture(),
  createPageFixture(),
];

export const createNavigationFixture = (): Navigation => ({
  entries: [
    {
      kind: NavigationEntryKind.Separator,
      title: 'Start',
    },
    {
      icon: 'BookOpenText',
      kind: NavigationEntryKind.Page,
      title: 'Overview',
      url: '/docs',
    },
    {
      entries: [
        {
          icon: 'Package',
          kind: NavigationEntryKind.Page,
          title: 'Write a book',
          url: '/docs/guides/write-a-book',
        },
        {
          kind: NavigationEntryKind.Link,
          title: 'Placement',
          url: '/docs/core:authoring#placement',
        },
      ],
      icon: 'ScrollText',
      index: {
        kind: NavigationEntryKind.Page,
        title: 'Guides',
        url: '/docs/guides',
      },
      kind: NavigationEntryKind.Folder,
      title: 'Guides',
    },
  ],
  title: 'Constitution',
});
