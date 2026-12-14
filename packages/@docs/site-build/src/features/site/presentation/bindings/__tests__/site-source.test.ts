import { describe, expect, it } from 'bun:test';

import type { DocsCollection } from 'fumadocs-mdx/config';
import { applyMdxPreset } from 'fumadocs-mdx/config';

import { createBookTermFixture } from '../../../__tests__/site.fixtures';
import type {
  ReadPageMarkdownUseCase,
  ResolveRepositoryLinkUseCase,
} from '../../../application/use-cases/queries';
import {
  remarkDiagrams,
  remarkDropHtml,
  remarkDropSummary,
  remarkDropTitle,
  remarkRelease,
  remarkRuleCards,
  remarkSections,
  remarkTerms,
} from '../../utils';
import { remarkInclude } from '../remark-include';
import { remarkRepoLinks } from '../remark-repo-links';
import { createSiteSource } from '../site-source';

const ROOT = '/repository';

const markdowns = new Map(
  Object.entries({
    [`${ROOT}/DECISIONS.md`]: '# Decisions\n\n> Why the rules are as they are.\n',
    [`${ROOT}/PROJECT.md`]: '# Project\n',
    [`${ROOT}/README.md`]: '# Constitution\n',
    [`${ROOT}/docs/guides/upgrade.md`]: '# Upgrade\n\n> Move to a new release.\n',
  }),
);

const terms = [
  createBookTermFixture(),
];

const readPageMarkdown: ReadPageMarkdownUseCase = (file) => markdowns.get(file);

const resolveRepositoryLink: ResolveRepositoryLinkUseCase = () => undefined;

const source = createSiteSource({
  findDocumentIcon: (file) => (file === `${ROOT}/DECISIONS.md` ? 'Scale' : undefined),
  findGuideIcon: (file) =>
    file === `${ROOT}/docs/guides/upgrade.md` ? 'CircleArrowUp' : undefined,
  listBookTerms: () => terms,
  readEntryDescription: (page) => (page === 'glossary' ? 'The words the rules use.' : undefined),
  readPageMarkdown,
  readRelease: () => '1.2.3',
  readSectionSummary: (title) => (title === 'Quick start' ? 'Install, pin, ratify.' : undefined),
  readTagline: () => 'The rules every repository is built by',
  repositoryRoot: ROOT,
  resolveRepositoryLink,
});

const emptySource = createSiteSource({
  findDocumentIcon: () => undefined,
  findGuideIcon: () => undefined,
  listBookTerms: () => [],
  readEntryDescription: () => undefined,
  readPageMarkdown,
  readRelease: () => '1.2.3',
  readSectionSummary: () => undefined,
  readTagline: () => '',
  repositoryRoot: ROOT,
  resolveRepositoryLink,
});

const readPage = async (collection: DocsCollection, path: string): Promise<unknown> => {
  const { schema } = collection.docs;
  const built =
    typeof schema === 'function'
      ? schema({
          path,
          source: '',
        })
      : schema;
  const validated = await built?.['~standard'].validate({});

  return validated !== undefined && 'value' in validated ? validated.value : validated;
};

const listRemarkPlugins = async (collection: DocsCollection): Promise<unknown[]> => {
  const { mdxOptions } = collection.docs;
  const options = typeof mdxOptions === 'function' ? await mdxOptions('bundler') : mdxOptions;

  return options?.remarkPlugins ?? [];
};

const listGlobalRemarkPlugins = async (): Promise<unknown[]> => {
  const { mdxOptions } = source.config;
  const preset = typeof mdxOptions === 'function' ? await mdxOptions() : mdxOptions;

  return (await applyMdxPreset(preset)('bundler')).remarkPlugins ?? [];
};

const repositoryPlugins = [
  [
    remarkInclude,
    {
      readPageMarkdown,
    },
  ],
  [
    remarkRepoLinks,
    {
      resolveRepositoryLink,
    },
  ],
];

const releasePlugins = [
  [
    remarkRelease,
    {
      version: '1.2.3',
    },
  ],
  remarkDiagrams,
];

describe('createSiteSource', () => {
  it.each([
    {
      collection: source.guide,
      dir: `${ROOT}/docs`,
      name: 'the guides',
    },
    {
      collection: source.overview,
      dir: ROOT,
      name: 'the overview',
    },
    {
      collection: source.documents,
      dir: ROOT,
      name: 'the documents',
    },
  ])("should collect $name from their folder of the repository's root", ({ collection, dir }) => {
    // Act
    const collected = collection.dir;

    // Assert
    expect(collected).toBe(dir);
  });

  it.each([
    {
      collection: source.overview,
      expected: {
        description: 'The rules every repository is built by',
        icon: 'BookOpenText',
        title: 'Overview',
      },
      name: 'the overview',
      path: `${ROOT}/README.md`,
    },
    {
      collection: source.quickStart,
      expected: {
        description: 'Install, pin, ratify.',
        icon: 'SquareTerminal',
        title: 'Quick start',
      },
      name: 'the quick start',
      path: `${ROOT}/README.md`,
    },
    {
      collection: source.glossary,
      expected: {
        description: 'The words the rules use.',
        icon: 'BookA',
        title: 'Glossary',
      },
      name: 'the glossary',
      path: `${ROOT}/PROJECT.md`,
    },
    {
      collection: source.documents,
      expected: {
        description: 'Why the rules are as they are.',
        icon: 'Scale',
        title: 'Decisions',
      },
      name: 'a document',
      path: `${ROOT}/DECISIONS.md`,
    },
    {
      collection: source.guide,
      expected: {
        description: 'Move to a new release.',
        icon: 'CircleArrowUp',
        title: 'Upgrade',
      },
      name: 'a guide',
      path: `${ROOT}/docs/guides/upgrade.md`,
    },
  ])(
    'should give $name the title, summary and icon the repository holds',
    async ({ collection, expected, path }) => {
      // Act
      const page = await readPage(collection, path);

      // Assert
      expect(page).toStrictEqual(expected);
    },
  );

  it("should compile the guides with the book's terms and the release the repository names", async () => {
    // Act
    const plugins = await listRemarkPlugins(source.guide);

    // Assert
    expect(plugins).toContainEqual([
      remarkTerms,
      {
        terms,
      },
    ]);
    expect(plugins).toContainEqual([
      remarkRelease,
      {
        version: '1.2.3',
      },
    ]);
  });

  it.each([
    {
      collection: source.documents,
      expected: {
        files: [
          'CONTRIBUTING.md',
          'DECISIONS.md',
        ],
        meta: [
          'meta.json',
        ],
      },
      name: 'the documents',
    },
    {
      collection: source.glossary,
      expected: {
        files: [
          'PROJECT.md',
        ],
        meta: [
          'meta.json',
        ],
      },
      name: 'the glossary',
    },
    {
      collection: source.guide,
      expected: {
        files: [
          '**/*.md',
        ],
        meta: undefined,
      },
      name: 'the guides',
    },
    {
      collection: source.overview,
      expected: {
        files: [
          'README.md',
        ],
        meta: [
          'meta.json',
        ],
      },
      name: 'the overview',
    },
    {
      collection: source.quickStart,
      expected: {
        files: [
          'README.md',
        ],
        meta: [
          'meta.json',
        ],
      },
      name: 'the quick start',
    },
  ])(
    'should collect $name from their files, loaded when asked, with their Markdown',
    ({ collection, expected }) => {
      // Act
      const collected = {
        async: collection.docs.async,
        files: collection.docs.files,
        meta: collection.meta.files,
        postprocess: collection.docs.postprocess,
      };

      // Assert
      expect<unknown>(collected).toStrictEqual({
        ...expected,
        async: true,
        postprocess: {
          includeProcessedMarkdown: true,
        },
      });
    },
  );

  it.each([
    {
      collection: source.documents,
      expected: [],
      name: 'the documents',
    },
    {
      collection: source.glossary,
      expected: [
        [
          remarkSections,
          {
            keep: 'Glossary',
          },
        ],
      ],
      name: 'the glossary',
    },
    {
      collection: source.guide,
      expected: [
        [
          remarkTerms,
          {
            terms,
          },
        ],
      ],
      name: 'the guides',
    },
    {
      collection: source.overview,
      expected: [
        [
          remarkSections,
          {
            drop: [
              'Quick start',
              'Documentation',
            ],
          },
        ],
        remarkDropHtml,
      ],
      name: 'the overview',
    },
    {
      collection: source.quickStart,
      expected: [
        [
          remarkSections,
          {
            keep: 'Quick start',
          },
        ],
        remarkDropSummary,
        remarkDropHtml,
      ],
      name: 'the quick start',
    },
  ])(
    'should compile $name with their own plugins and those of every file of the repository',
    async ({ collection, expected }) => {
      // Act
      const plugins = await listRemarkPlugins(collection);

      // Assert
      expect(plugins.slice(0, expected.length + 5)).toStrictEqual([
        remarkDropTitle,
        ...expected,
        ...repositoryPlugins,
        ...releasePlugins,
      ]);
    },
  );

  it("should compile the book's pages with its rule cards and the release", async () => {
    // Act
    const plugins = await listGlobalRemarkPlugins();

    // Assert
    expect(plugins.slice(0, 4)).toStrictEqual([
      remarkDropTitle,
      remarkRuleCards,
      ...releasePlugins,
    ]);
  });

  it.each([
    {
      collection: emptySource.glossary,
      expected: {
        description: '',
        icon: 'BookA',
        title: 'Glossary',
      },
      name: 'the glossary',
      path: `${ROOT}/PROJECT.md`,
    },
    {
      collection: emptySource.quickStart,
      expected: {
        description: '',
        icon: 'SquareTerminal',
        title: 'Quick start',
      },
      name: 'the quick start',
      path: `${ROOT}/README.md`,
    },
  ])(
    'should give $name no summary when the repository holds none',
    async ({ collection, expected, path }) => {
      // Act
      const page = await readPage(collection, path);

      // Assert
      expect(page).toStrictEqual(expected);
    },
  );
});
