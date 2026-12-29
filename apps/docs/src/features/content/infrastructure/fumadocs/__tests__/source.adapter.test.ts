import { describe, expect, it } from 'bun:test';

import { readGolden } from '#/__tests__/golden.fixtures';
import { createSignal } from '#/__tests__/signal.fixtures';

import { parseAddress } from '../../../__tests__/content.fixtures';
import type { Navigation } from '../../../application/contracts';
import { NavigationEntryKind } from '../../../application/contracts';
import { describePageReader } from '../../../application/contracts/__tests__/page-reader.suite';
import { describeSiteExport } from '../../../application/contracts/__tests__/site-export.suite';
import type { Page } from '../../../domain/page/entities';
import {
  createBookPage,
  createCollection,
  createSiteCollectionsFixture,
  createSiteFixture,
} from './source.fixtures';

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
];

const navigation: Navigation = {
  entries: [
    {
      kind: NavigationEntryKind.Page,
      title: 'Overview',
      url: '/docs',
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
    reader: createSiteFixture(),
  }),
);

describeSiteExport('the Fumadocs site', () =>
  Promise.resolve({
    pages,
    site: createSiteFixture(),
  }),
);

describe('createFumadocsSite', () => {
  it("should head the page's Markdown with its title and address", async () => {
    // Act
    const markdown = await createSiteFixture().findMarkdown(
      parseAddress('guides/upgrade'),
      createSignal(),
    );

    // Assert
    expect(markdown).toBe('# Upgrade (/docs/guides/upgrade)\n\n> About Upgrade\n\npinned');
  });

  it('should lead the links of a page to its own release, and leave out a summary it has not', async () => {
    // Arrange
    const site = createSiteFixture({
      collections: {
        ...createSiteCollectionsFixture(),
        guide: createCollection([
          {
            description: '',
            path: 'guides/upgrade.md',
            text: 'See [Core](/docs/core), [all](/docs), [a part](/docs#start "Start"), [it][ref] and [out](/docs-api).\n\n[ref]: /docs "All"\n[last]: /docs',
            title: 'Upgrade',
          },
        ]),
      },
      servedBase: '/v0.70.0/',
    });

    // Act
    const markdown = await site.findMarkdown(parseAddress('guides/upgrade'), createSignal());

    // Assert
    expect(markdown).toBe(
      '# Upgrade (/v0.70.0/docs/guides/upgrade)\n\nSee [Core](/v0.70.0/docs/core), [all](/v0.70.0/docs), [a part](/v0.70.0/docs#start "Start"), [it][ref] and [out](/docs-api).\n\n[ref]: /v0.70.0/docs "All"\n[last]: /v0.70.0/docs',
    );
  });

  it('should list every page of the sidebar with its address and summary as the golden file shows', async () => {
    // Act
    const index = await createSiteFixture().readLlmsIndex(createSignal());

    // Assert
    expect(index).toBe(await readGolden(new URL('llms-index.golden.txt', import.meta.url), index));
  });

  it('should hold every page in Markdown, each headed by its title and address, as the golden file shows', async () => {
    // Act
    const text = await createSiteFixture().readLlmsText(createSignal());

    // Assert
    expect(text).toBe(await readGolden(new URL('llms-full.golden.txt', import.meta.url), text));
  });

  it.each<{
    addresses: readonly string[];
    read: (site: ReturnType<typeof createSiteFixture>) => Promise<string | undefined>;
    text: string;
  }>([
    {
      addresses: [
        '/v0.70.0/docs',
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
      const text = await read(
        createSiteFixture({
          servedBase: '/v0.70.0/',
        }),
      );

      // Assert
      expect(collectAddresses(text)).toStrictEqual(addresses);
    },
  );

  it("should leave a release's base out of the navigation, which the router adds itself", async () => {
    // Arrange
    const site = createSiteFixture({
      servedBase: '/v0.70.0/',
    });

    // Act
    const read = await site.readNavigation(createSignal());

    // Assert
    expect(read).toStrictEqual(navigation);
  });

  it('should index every page and section of its text for the search', async () => {
    // Act
    const exported = await createSiteFixture().readSearchIndex(createSignal());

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
    ]);
  });

  it('should read nothing when the caller has aborted the read', async () => {
    // Arrange
    const signal = AbortSignal.abort();

    // Act
    const failure = await createSiteFixture()
      .listPages(signal)
      .catch((error: unknown) => error);

    // Assert
    expect(failure).toBe(signal.reason);
  });

  it('should fail as a defect when the loader serves a page under no address a reader can name', async () => {
    // Arrange
    const tooLong = 'a'.repeat(257);
    const site = createSiteFixture({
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
    });

    // Act
    const failure = await site.listPages(createSignal()).catch((error: unknown) => error);

    // Assert
    expect(failure).toBeInstanceOf(RangeError);
  });
});
