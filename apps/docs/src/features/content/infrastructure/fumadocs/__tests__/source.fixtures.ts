import type { SiteLayout } from '@droneey/docs-site-build/modules/layout';

import type { BookPage, SiteCollections } from '../source.adapter';
import { createFumadocsSite } from '../source.adapter';

type SiteSource = ReturnType<SiteCollections['guide']['toFumadocsSource']>;

interface PageInput {
  readonly icon?: string;
  readonly path: string;
  readonly text: string;
  readonly title: string;
}

const createSource = (pages: readonly PageInput[]): SiteSource => ({
  files: pages.map(({ icon, path, text, title }) => ({
    data: {
      description: `About ${title}`,
      ...(icon === undefined
        ? {}
        : {
            icon,
          }),
      getText: (kind) => Promise.resolve(kind === 'processed' ? text : ''),
      structuredData: {
        contents: [
          {
            content: text,
            heading: undefined,
          },
        ],
        headings: [],
      },
      title,
    },
    path,
    type: 'page',
  })),
});

const createCollection = (pages: readonly PageInput[]): SiteCollections['guide'] => ({
  toFumadocsSource: () => createSource(pages),
});

export const createBookPage = (
  {
    address,
    path,
  }: {
    readonly address: string;
    readonly path: string;
  },
  title: string,
  text: string,
): BookPage => ({
  body: () =>
    Promise.resolve({
      structuredData: {
        contents: [
          {
            content: text,
            heading: undefined,
          },
        ],
        headings: [],
      },
    }),
  description: `About ${title}`,
  markdown: text,
  path,
  slugs: address.split('/'),
  title,
});

const createBookPagesFixture = (): readonly BookPage[] => [
  createBookPage(
    {
      address: 'core',
      path: 'core/index.md',
    },
    'Core',
    'rules',
  ),
  createBookPage(
    {
      address: 'core:code',
      path: 'core/_code.md',
    },
    'Code',
    'read',
  ),
  createBookPage(
    {
      address: 'reference:terms',
      path: 'reference/_terms.md',
    },
    'Terms',
    'words',
  ),
];

const createSiteCollectionsFixture = (): SiteCollections => ({
  documents: createCollection([
    {
      path: 'DECISIONS.md',
      text: 'decided',
      title: 'Decisions',
    },
  ]),
  glossary: createCollection([
    {
      path: 'PROJECT.md',
      text: 'terms',
      title: 'Glossary',
    },
  ]),
  guide: createCollection([
    {
      icon: 'Package',
      path: 'guides/upgrade.md',
      text: 'pinned',
      title: 'Upgrade',
    },
  ]),
  overview: createCollection([
    {
      path: 'README.md',
      text: 'overview',
      title: 'Overview',
    },
  ]),
  quickStart: createCollection([
    {
      path: 'README.md',
      text: 'install',
      title: 'Start',
    },
  ]),
});

const createSiteLayoutFixture = (): SiteLayout => ({
  documents: {
    'DECISIONS.md': 'decisions',
  },
  folders: [
    {
      data: {
        pages: [
          'index',
          'quick-start',
          './guides/upgrade',
          '[Glossary](/docs/glossary)',
          '---Rules---',
          'core',
          'reference',
        ],
        title: 'Constitution',
      },
      path: 'meta.json',
      type: 'meta',
    },
    {
      data: {
        icon: 'Scale',
        title: 'Core',
      },
      path: 'core/meta.json',
      type: 'meta',
    },
  ],
  glossary: 'glossary',
  quickStart: 'quick-start',
});

export const createSiteFixture = (
  overrides: Partial<Parameters<typeof createFumadocsSite>[0]> = {},
): ReturnType<typeof createFumadocsSite> =>
  createFumadocsSite({
    book: createBookPagesFixture(),
    collections: createSiteCollectionsFixture(),
    layout: createSiteLayoutFixture(),
    servedBase: '/',
    ...overrides,
  });
