import { describe, expect, it } from 'bun:test';

import { readGolden } from '#/__tests__/golden.fixtures';

import { parseAddress } from '../../../__tests__/content.fixtures';
import type { Navigation } from '../../../application/contracts';
import { NavigationEntryKind } from '../../../application/contracts';
import { describePageReader } from '../../../application/contracts/__tests__/page-reader.suite';
import { describeSiteExport } from '../../../application/contracts/__tests__/site-export.suite';
import type { Page } from '../../../domain/page/entities';
import { createFumadocsSite } from '../source.adapter';
import {
  createBookPage,
  createBookPagesFixture,
  createSiteCollectionsFixture,
  createSiteLayoutFixture,
} from './source.fixtures';

type Site = ReturnType<typeof createFumadocsSite>;

const createSiteUnder = (servedBase: string): Site =>
  createFumadocsSite({
    book: createBookPagesFixture(),
    collections: createSiteCollectionsFixture(),
    layout: createSiteLayoutFixture(),
    servedBase,
  });

const createSignal = (): AbortSignal => new AbortController().signal;

const readBody = (markdown: string | undefined): string | undefined =>
  markdown?.split('\n\n').slice(1).join('\n\n');

const collectAddresses = (text: string | undefined): readonly string[] =>
  Array.from(
    text?.matchAll(/\((?<address>\/[^)]*)\)/gu) ?? [],
    ({ groups }) => groups?.address ?? '',
  );

const listIndexedIds = (exported: string): unknown =>
  JSON.parse(exported).internalDocumentIDStore.internalIdToId;

const createPage = (
  address: string,
  { collection, path, title }: Pick<Page, 'collection' | 'path' | 'title'>,
): Page => ({
  address: parseAddress(address),
  collection,
  description: `About ${title}`,
  path,
  title,
});

const pages = [
  createPage('core', {
    collection: 'book',
    path: 'core/index.md',
    title: 'Core',
  }),
  createPage('core:code', {
    collection: 'book',
    path: 'core/_code.md',
    title: 'Code',
  }),
  createPage('reference:terms', {
    collection: 'book',
    path: 'reference/_terms.md',
    title: 'Terms',
  }),
  createPage('decisions', {
    collection: 'documents',
    path: 'DECISIONS.md',
    title: 'Decisions',
  }),
  createPage('glossary', {
    collection: 'glossary',
    path: 'PROJECT.md',
    title: 'Glossary',
  }),
  createPage('guides/upgrade', {
    collection: 'guide',
    path: 'guides/upgrade.md',
    title: 'Upgrade',
  }),
  createPage('', {
    collection: 'overview',
    path: 'README.md',
    title: 'Overview',
  }),
  createPage('quick-start', {
    collection: 'quickStart',
    path: 'README.md',
    title: 'Start',
  }),
];

const navigation: Navigation = {
  entries: [
    {
      kind: NavigationEntryKind.Page,
      title: 'Overview',
      url: '/docs',
    },
    {
      kind: NavigationEntryKind.Page,
      title: 'Start',
      url: '/docs/quick-start',
    },
    {
      icon: 'Package',
      kind: NavigationEntryKind.Page,
      title: 'Upgrade',
      url: '/docs/guides/upgrade',
    },
    {
      kind: NavigationEntryKind.Link,
      title: 'Glossary',
      url: '/docs/glossary',
    },
    {
      kind: NavigationEntryKind.Separator,
      title: 'Rules',
    },
    {
      entries: [
        {
          kind: NavigationEntryKind.Page,
          title: 'Code',
          url: '/docs/core:code',
        },
      ],
      icon: 'Scale',
      index: {
        kind: NavigationEntryKind.Page,
        title: 'Core',
        url: '/docs/core',
      },
      kind: NavigationEntryKind.Folder,
      title: 'Core',
    },
    {
      entries: [
        {
          kind: NavigationEntryKind.Page,
          title: 'Terms',
          url: '/docs/reference:terms',
        },
      ],
      kind: NavigationEntryKind.Folder,
      title: 'Reference',
    },
  ],
  title: 'Constitution',
};

describePageReader('the Fumadocs site', () =>
  Promise.resolve({
    navigation,
    pages,
    reader: createSiteUnder('/'),
  }),
);

describeSiteExport('the Fumadocs site', () =>
  Promise.resolve({
    pages,
    site: createSiteUnder('/'),
  }),
);

describe('createFumadocsSite', () => {
  it.each([
    {
      address: 'guides/upgrade',
      body: 'pinned',
      condition: 'a page has the address',
    },
    {
      address: 'guides/moved',
      body: undefined,
      condition: 'no page has it',
    },
  ])('should read the page in Markdown when $condition', async ({ address, body }) => {
    // Act
    const markdown = await createSiteUnder('/').findMarkdown(parseAddress(address), createSignal());

    // Assert
    expect(readBody(markdown)).toBe(body);
  });

  it('should list every page of the sidebar with its address and summary as the golden file shows', async () => {
    // Act
    const index = await createSiteUnder('/').readLlmsIndex(createSignal());

    // Assert
    expect(index).toBe(await readGolden(new URL('llms-index.golden.txt', import.meta.url), index));
  });

  it('should hold every page in Markdown, each headed by its title and address, as the golden file shows', async () => {
    // Act
    const text = await createSiteUnder('/').readLlmsText(createSignal());

    // Assert
    expect(text).toBe(await readGolden(new URL('llms-full.golden.txt', import.meta.url), text));
  });

  it.each<{
    addresses: readonly string[];
    read: (site: Site) => Promise<string | undefined>;
    text: string;
  }>([
    {
      addresses: [
        '/v0.70.0/docs',
        '/v0.70.0/docs/quick-start',
        '/v0.70.0/docs/guides/upgrade',
        '/v0.70.0/docs/glossary',
        '/v0.70.0/docs/core',
        '/v0.70.0/docs/core:code',
        '/v0.70.0/docs/reference:terms',
      ],
      read: (site) => site.readLlmsIndex(createSignal()),
      text: 'index',
    },
    {
      addresses: [
        '/v0.70.0/docs/guides/upgrade',
      ],
      read: (site) => site.findMarkdown(parseAddress('guides/upgrade'), createSignal()),
      text: "page's Markdown",
    },
  ])(
    "should address the pages under the site's base in the $text when the site is served under one",
    async ({ addresses, read }) => {
      // Act
      const text = await read(createSiteUnder('/v0.70.0/'));

      // Assert
      expect(collectAddresses(text)).toStrictEqual(addresses);
    },
  );

  it.each([
    {
      condition: "the site is served at the host's root",
      servedBase: '/',
    },
    {
      condition: "the site is served under a release's base, which the router adds itself",
      servedBase: '/v0.70.0/',
    },
  ])(
    'should lay the navigation out by the sidebar, with icon names and links, when $condition',
    async ({ servedBase }) => {
      // Act
      const read = await createSiteUnder(servedBase).readNavigation(createSignal());

      // Assert
      expect(read).toStrictEqual(navigation);
    },
  );

  it('should index every page and section of its text for the search', async () => {
    // Act
    const exported = await createSiteUnder('/').readSearchIndex(createSignal());

    // Assert
    expect(listIndexedIds(exported)).toStrictEqual([
      '/docs/core',
      '/docs/core-0',
      '/docs/core-1',
      '/docs/core:code',
      '/docs/core:code-0',
      '/docs/core:code-1',
      '/docs/reference:terms',
      '/docs/reference:terms-0',
      '/docs/reference:terms-1',
      '/docs/decisions',
      '/docs/decisions-0',
      '/docs/decisions-1',
      '/docs/glossary',
      '/docs/glossary-0',
      '/docs/glossary-1',
      '/docs/guides/upgrade',
      '/docs/guides/upgrade-0',
      '/docs/guides/upgrade-1',
      '/docs',
      '/docs-0',
      '/docs-1',
      '/docs/quick-start',
      '/docs/quick-start-0',
      '/docs/quick-start-1',
    ]);
  });

  it('should read nothing when the caller has aborted the read', async () => {
    // Arrange
    const controller = new AbortController();

    controller.abort();

    // Act
    const failure = await createSiteUnder('/')
      .listPages(controller.signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toBe(controller.signal.reason);
  });

  it('should fail as a defect when the loader serves a page under no address a reader can name', async () => {
    // Arrange
    const tooLong = 'a'.repeat(257);
    const site = createFumadocsSite({
      book: [
        createBookPage(
          {
            address: tooLong,
            path: `${tooLong}.md`,
          },
          'Long',
          'long',
        ),
      ],
      collections: createSiteCollectionsFixture(),
      layout: createSiteLayoutFixture(),
      servedBase: '/',
    });

    // Act
    const failure = await site.listPages(createSignal()).catch((error: unknown) => error);

    // Assert
    expect(failure).toBeInstanceOf(RangeError);
  });
});
