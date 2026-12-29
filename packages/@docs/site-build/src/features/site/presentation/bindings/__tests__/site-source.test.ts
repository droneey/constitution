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
  remarkDropTitle,
  remarkRelease,
  remarkRuleCards,
  remarkSections,
  remarkTerms,
} from '../../utils';
import { remarkInclude } from '../remark-include';
import { remarkPageText } from '../remark-page-text';
import { remarkRepoLinks } from '../remark-repo-links';
import { createSiteSource } from '../site-source';

const ROOT = '/repository';

const markdowns = new Map(
  Object.entries({
    [`${ROOT}/DECISIONS.md`]: '# Decisions\n\n> Why the rules are as they are.\n',
    [`${ROOT}/PROJECT.md`]: '# Project\n',
    [`${ROOT}/README.md`]: '# Constitution\n',
    [`${ROOT}/docs/guides/write-a-book.md`]: '# Write a book\n\n> Rules of your own.\n',
  }),
);

const terms = [
  createBookTermFixture(),
];

const readPageMarkdown: ReadPageMarkdownUseCase = (file) => markdowns.get(file);

const resolveRepositoryLink: ResolveRepositoryLinkUseCase = () => undefined;

const input = {
  findDocumentIcon: (file: string) => (file === `${ROOT}/DECISIONS.md` ? 'Scale' : undefined),
  findGuideIcon: (file: string) =>
    file === `${ROOT}/docs/guides/write-a-book.md` ? 'Package' : undefined,
  listBookTerms: () => terms,
  readEntryDescription: (page: string) =>
    page === 'glossary' ? 'The words the rules use.' : undefined,
  readPageMarkdown,
  readRelease: () => '1.2.3',
  readTagline: () => 'The rules every repository is built by',
  repositoryRoot: ROOT,
  resolveRepositoryLink,
};

const source = createSiteSource(input);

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
      findLinkedTerm: expect.any(Function),
      readPageMarkdown,
    },
  ],
  [
    remarkRepoLinks,
    {
      findLinkedTerm: expect.any(Function),
      resolveRepositoryLink,
    },
  ],
  remarkPageText,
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

const collections = [
  {
    collection: source.documents,
    dir: ROOT,
    files: [
      'CONTRIBUTING.md',
      'DECISIONS.md',
    ],
    meta: [
      'meta.json',
    ],
    name: 'the documents',
    page: {
      description: 'Why the rules are as they are.',
      icon: 'Scale',
      title: 'Decisions',
    },
    path: `${ROOT}/DECISIONS.md`,
    plugins: [],
  },
  {
    collection: source.glossary,
    dir: ROOT,
    files: [
      'PROJECT.md',
    ],
    meta: [
      'meta.json',
    ],
    name: 'the glossary',
    page: {
      description: 'The words the rules use.',
      icon: 'BookA',
      title: 'Glossary',
    },
    path: `${ROOT}/PROJECT.md`,
    plugins: [
      [
        remarkSections,
        {
          keep: 'Glossary',
        },
      ],
    ],
  },
  {
    collection: source.guide,
    dir: `${ROOT}/docs`,
    files: [
      '**/*.md',
    ],
    meta: undefined,
    name: 'the guides',
    page: {
      description: 'Rules of your own.',
      icon: 'Package',
      title: 'Write a book',
    },
    path: `${ROOT}/docs/guides/write-a-book.md`,
    plugins: [
      [
        remarkTerms,
        {
          terms,
        },
      ],
    ],
  },
  {
    collection: source.overview,
    dir: ROOT,
    files: [
      'README.md',
    ],
    meta: [
      'meta.json',
    ],
    name: 'the overview',
    page: {
      description: 'The rules every repository is built by',
      icon: 'BookOpenText',
      title: 'Overview',
    },
    path: `${ROOT}/README.md`,
    plugins: [
      [
        remarkSections,
        {
          drop: [
            'Documentation',
          ],
        },
      ],
      remarkDropHtml,
    ],
  },
];

describe('createSiteSource', () => {
  it.each(collections)(
    'should collect $name from their files, loaded when asked, with their Markdown',
    ({ collection, dir, files, meta }) => {
      // Act
      const collected = {
        async: collection.docs.async,
        dir: collection.dir,
        files: collection.docs.files,
        meta: collection.meta.files,
        postprocess: collection.docs.postprocess,
      };

      // Assert
      expect<unknown>(collected).toStrictEqual({
        async: true,
        dir,
        files,
        meta,
        postprocess: {
          includeProcessedMarkdown: true,
        },
      });
    },
  );

  it.each(collections)(
    'should give a page of $name the title, summary and icon the repository holds',
    async ({ collection, page, path }) => {
      // Act
      const read = await readPage(collection, path);

      // Assert
      expect(read).toStrictEqual(page);
    },
  );

  it.each(collections)(
    'should compile $name with their own plugins and those of every file of the repository',
    async ({ collection, plugins }) => {
      // Act
      const compiling = await listRemarkPlugins(collection);

      // Assert
      expect(compiling.slice(0, plugins.length + 6)).toStrictEqual([
        remarkDropTitle,
        ...plugins,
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

  it('should give the glossary no summary when the repository holds none', async () => {
    // Arrange
    const { glossary } = createSiteSource({
      ...input,
      readEntryDescription: () => undefined,
    });

    // Act
    const page = await readPage(glossary, `${ROOT}/PROJECT.md`);

    // Assert
    expect(page).toHaveProperty('description', '');
  });
});
