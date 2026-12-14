import { join } from 'node:path';

import type { RehypeCodeOptions } from 'fumadocs-core/mdx-plugins';
import type { DocsCollection, MDXPresetOptions } from 'fumadocs-mdx/config';
import { applyMdxPreset, defineConfig, defineDocs } from 'fumadocs-mdx/config';
import type { PluggableList } from 'unified';
import { z } from 'zod';

import type {
  FindDocumentIconUseCase,
  FindGuideIconUseCase,
  ListBookTermsUseCase,
  ReadEntryDescriptionUseCase,
  ReadPageMarkdownUseCase,
  ReadReleaseUseCase,
  ReadSectionSummaryUseCase,
  ReadTaglineUseCase,
  ResolveRepositoryLinkUseCase,
} from '../../application/use-cases/queries';
import { ICONS_BY_ADDRESS } from '../../domain/page/constants';
import {
  DOCUMENTATION_SECTION,
  docsFolderPath,
  GLOSSARY,
  QUICK_START,
} from '../../domain/source/constants';
import { PSEUDO } from '../constants';
import {
  codeTheme,
  createTokenKindsTransformer,
  remarkDiagrams,
  remarkDropHtml,
  remarkDropSummary,
  remarkDropTitle,
  remarkRelease,
  remarkRuleCards,
  remarkSections,
  remarkTerms,
} from '../utils';
import type { MarkdownSchema } from './markdown-schema';
import { createMarkdownSchema } from './markdown-schema';
import { remarkInclude } from './remark-include';
import { remarkRepoLinks } from './remark-repo-links';

interface SiteSourceInput {
  readonly findDocumentIcon: FindDocumentIconUseCase;
  readonly findGuideIcon: FindGuideIconUseCase;
  readonly listBookTerms: ListBookTermsUseCase;
  readonly readEntryDescription: ReadEntryDescriptionUseCase;
  readonly readPageMarkdown: ReadPageMarkdownUseCase;
  readonly readRelease: ReadReleaseUseCase;
  readonly readSectionSummary: ReadSectionSummaryUseCase;
  readonly readTagline: ReadTaglineUseCase;
  readonly repositoryRoot: string;
  readonly resolveRepositoryLink: ResolveRepositoryLinkUseCase;
}

const QUICK_START_SECTION = 'Quick start';

const tokenKindsTransformer = createTokenKindsTransformer();

const CODE_OPTIONS: RehypeCodeOptions = {
  langs: [
    'ts',
    'tsx',
    'json',
    'yaml',
    'toml',
    'bash',
    'md',
    PSEUDO,
  ],
  // Why: Fumadocs' language icon is raw SVG markup, which the page would set as HTML.
  icon: false,
  defaultColor: 'light',
  mergeSameStyleTokens: true,
  // Why: Fumadocs' defaults name two themes, which a single theme of the options would not replace.
  themes: {
    light: codeTheme,
  },
  transformers: [
    tokenKindsTransformer,
  ],
} as const;

const createMarkdownPreset = (
  input: SiteSourceInput,
  remarkPlugins: PluggableList,
): MDXPresetOptions => ({
  rehypeCodeOptions: CODE_OPTIONS,
  remarkPlugins: (plugins) => [
    remarkDropTitle,
    ...remarkPlugins,
    [
      remarkRelease,
      {
        version: input.readRelease(),
      },
    ],
    remarkDiagrams,
    ...plugins,
  ],
});

const createMarkdownOptions = (
  input: SiteSourceInput,
  remarkPlugins: PluggableList,
): ReturnType<typeof applyMdxPreset> =>
  applyMdxPreset(
    createMarkdownPreset(input, [
      ...remarkPlugins,
      [
        remarkInclude,
        {
          readPageMarkdown: input.readPageMarkdown,
        },
      ],
      [
        remarkRepoLinks,
        {
          resolveRepositoryLink: input.resolveRepositoryLink,
        },
      ],
    ]),
  );

type Docs = DocsCollection<MarkdownSchema>;

interface RootDocuments {
  readonly files: readonly string[];
  readonly remarkPlugins: PluggableList;
  readonly schema: (context: { path: string }) => MarkdownSchema;
}

/** the fumadocs-mdx collections of the repository's documents, and the global config */
interface SiteSource {
  readonly config: ReturnType<typeof defineConfig>;
  readonly documents: Docs;
  readonly glossary: Docs;
  readonly guide: Docs;
  readonly overview: Docs;
  readonly quickStart: Docs;
}

// Why: the repository's root holds no sidebar, only the README and the tools' configurations.
const defineRootDocs = (
  input: SiteSourceInput,
  { files, remarkPlugins, schema }: RootDocuments,
): Docs =>
  defineDocs({
    dir: input.repositoryRoot,
    meta: {
      files: [
        'meta.json',
      ],
    },
    docs: {
      async: true,
      files: [
        ...files,
      ],
      postprocess: {
        includeProcessedMarkdown: true,
      },
      schema,
      mdxOptions: createMarkdownOptions(input, remarkPlugins),
    },
  });

/**
 * @throws {SourceError} when the standard book's package names no release version, the brand
 * holds no tagline, the README has no Documentation section, the standard book is absent or
 * reading it finds any breach, or a page's included file or anchor is missing
 */
const createSiteSource = (input: SiteSourceInput): SiteSource => {
  const createSchema = (findIcon: Parameters<typeof createMarkdownSchema>[1]) =>
    createMarkdownSchema(input.readPageMarkdown, findIcon);

  return {
    // Why: only the book's pages, which the site-modules Vite plugin serves from memory,
    // are compiled with no collection; they hold no file to include or link by path,
    // since the model writes the site's addresses into them.
    config: defineConfig({
      mdxOptions: createMarkdownPreset(input, [
        remarkRuleCards,
      ]),
    }),
    documents: defineRootDocs(input, {
      files: [
        'CONTRIBUTING.md',
        'DECISIONS.md',
      ],
      remarkPlugins: [],
      schema: createSchema(input.findDocumentIcon),
    }),
    glossary: defineRootDocs(input, {
      files: [
        'PROJECT.md',
      ],
      remarkPlugins: [
        [
          remarkSections,
          {
            keep: 'Glossary',
          },
        ],
      ],
      schema: (context) =>
        createSchema(() => ICONS_BY_ADDRESS[`/${GLOSSARY}`])(context).extend({
          description: z.string().default(input.readEntryDescription(GLOSSARY) ?? ''),
          title: z.string().default('Glossary'),
        }),
    }),
    guide: defineDocs({
      dir: join(input.repositoryRoot, docsFolderPath),
      docs: {
        async: true,
        files: [
          '**/*.md',
        ],
        postprocess: {
          includeProcessedMarkdown: true,
        },
        schema: createSchema(input.findGuideIcon),
        mdxOptions: createMarkdownOptions(input, [
          [
            remarkTerms,
            {
              terms: input.listBookTerms(),
            },
          ],
        ]),
      },
    }),
    overview: defineRootDocs(input, {
      files: [
        'README.md',
      ],
      remarkPlugins: [
        [
          remarkSections,
          {
            drop: [
              QUICK_START_SECTION,
              DOCUMENTATION_SECTION,
            ],
          },
        ],
        remarkDropHtml,
      ],
      schema: (context) =>
        createSchema(() => ICONS_BY_ADDRESS[''])(context).extend({
          description: z.string().default(input.readTagline()),
          title: z.string().default('Overview'),
        }),
    }),
    quickStart: defineRootDocs(input, {
      files: [
        'README.md',
      ],
      remarkPlugins: [
        [
          remarkSections,
          {
            keep: QUICK_START_SECTION,
          },
        ],
        remarkDropSummary,
        remarkDropHtml,
      ],
      schema: (context) =>
        createSchema(() => ICONS_BY_ADDRESS[`/${QUICK_START}`])(context).extend({
          description: z.string().default(input.readSectionSummary(QUICK_START_SECTION) ?? ''),
          title: z.string().default(QUICK_START_SECTION),
        }),
    }),
  };
};

export type { SiteSource };
export { createSiteSource };
