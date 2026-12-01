import type { SiteLayout } from '#/shared/types';

import type { createFumadocsContent, SiteCollections } from '../source.adapter';

type SiteSource = ReturnType<SiteCollections['guide']['toFumadocsSource']>;

interface PageInput {
  readonly icon?: string;
  readonly path: string;
  readonly text: string;
  readonly title: string;
}

const sourceOf = (pages: readonly PageInput[]): SiteSource => ({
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

const collectionOf = (pages: readonly PageInput[]): SiteCollections['guide'] => ({
  toFumadocsSource: () => sourceOf(pages),
});

type BookPages = Parameters<typeof createFumadocsContent>[0]['book'];

const bookPageOf = (
  {
    address,
    path,
  }: {
    readonly address: string;
    readonly path: string;
  },
  title: string,
  text: string,
): BookPages[number] => ({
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

export const bookPagesFixture = (): BookPages => [
  bookPageOf(
    {
      address: 'core',
      path: 'core/index.md',
    },
    'Core',
    'rules',
  ),
  bookPageOf(
    {
      address: 'core:code',
      path: 'core/_code.md',
    },
    'Code',
    'read',
  ),
];

export const siteCollectionsFixture = (): SiteCollections => ({
  documents: collectionOf([
    {
      path: 'DECISIONS.md',
      text: 'decided',
      title: 'Decisions',
    },
  ]),
  glossary: collectionOf([
    {
      path: 'PROJECT.md',
      text: 'terms',
      title: 'Glossary',
    },
  ]),
  guide: collectionOf([
    {
      icon: 'Package',
      path: 'guides/upgrade.md',
      text: 'pinned',
      title: 'Upgrade',
    },
  ]),
  overview: collectionOf([
    {
      path: 'README.md',
      text: 'overview',
      title: 'Overview',
    },
  ]),
  quickStart: collectionOf([
    {
      path: 'README.md',
      text: 'install',
      title: 'Start',
    },
  ]),
});

export const siteLayoutFixture = (): SiteLayout => ({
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
          'external:[Names](/docs/core:code)',
          'core',
        ],
        title: 'Constitution',
      },
      path: 'meta.json',
      type: 'meta',
    },
  ],
  glossary: 'glossary',
  quickStart: 'quick-start',
});
