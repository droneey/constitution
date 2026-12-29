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
  ReadTaglineUseCase,
  ResolveRepositoryLinkUseCase,
} from '../../application/use-cases/queries';
import { ICONS_BY_ADDRESS } from '../../domain/page/constants';
import { DOCUMENTATION_SECTION, docsFolderPath, GLOSSARY } from '../../domain/source/constants';
import { PSEUDO } from '../constants';
import {
  codeTheme,
  createTokenKindsTransformer,
  remarkDiagrams,
  remarkDropHtml,
  remarkDropTitle,
  remarkRelease,
  remarkRuleCards,
  remarkSections,
  remarkTerms,
} from '../utils';
import type { FindLinkedTerm } from './find-linked-term';
import { createFindLinkedTerm } from './find-linked-term';
import type { MarkdownSchema } from './markdown-schema';
import { createMarkdownSchema } from './markdown-schema';
import { remarkInclude } from './remark-include';
import { remarkPageText } from './remark-page-text';
import { remarkRepoLinks } from './remark-repo-links';

interface SiteSourceInput {
  readonly findDocumentIcon: FindDocumentIconUseCase;
  readonly findGuideIcon: FindGuideIconUseCase;
  readonly listBookTerms: ListBookTermsUseCase;
  readonly readEntryDescription: ReadEntryDescriptionUseCase;
  readonly readPageMarkdown: ReadPageMarkdownUseCase;
  readonly readRelease: ReadReleaseUseCase;
  readonly readTagline: ReadTaglineUseCase;
  readonly repositoryRoot: string;
  readonly resolveRepositoryLink: ResolveRepositoryLinkUseCase;
}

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

interface CollectionsInput extends SiteSourceInput {
  readonly findLinkedTerm: FindLinkedTerm;
}

const createMarkdownOptions = (
  input: CollectionsInput,
  remarkPlugins: PluggableList,
): ReturnType<typeof applyMdxPreset> =>
  applyMdxPreset(
    createMarkdownPreset(input, [
      ...remarkPlugins,
      [
        remarkInclude,
        {
          findLinkedTerm: input.findLinkedTerm,
          readPageMarkdown: input.readPageMarkdown,
        },
      ],
      [
        remarkRepoLinks,
        {
          findLinkedTerm: input.findLinkedTerm,
          resolveRepositoryLink: input.resolveRepositoryLink,
        },
      ],
      remarkPageText,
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
}

// Why: the repository's root holds no sidebar, only the README and the tools' configurations.
const defineRootDocs = (
  input: CollectionsInput,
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
 * reading it finds any breach, or a page's included file or anchor, or a term it links, is missing
 */
const createSiteSource = (input: SiteSourceInput): SiteSource => {
  const createSchema = (findIcon: Parameters<typeof createMarkdownSchema>[1]) =>
    createMarkdownSchema(input.readPageMarkdown, findIcon);
  const terms = input.listBookTerms();
  const collectionsInput = {
    ...input,
    findLinkedTerm: createFindLinkedTerm({
      resolveRepositoryLink: input.resolveRepositoryLink,
      terms,
    }),
  };

  return {
    // Why: only the book's pages, which the site-modules Vite plugin serves from memory,
    // are compiled with no collection; they hold no file to include or link by path,
    // since the model writes the site's addresses into them.
    config: defineConfig({
      mdxOptions: createMarkdownPreset(input, [
        remarkRuleCards,
      ]),
    }),
    documents: defineRootDocs(collectionsInput, {
      files: [
        'CONTRIBUTING.md',
        'DECISIONS.md',
      ],
      remarkPlugins: [],
      schema: createSchema(input.findDocumentIcon),
    }),
    glossary: defineRootDocs(collectionsInput, {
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
        mdxOptions: createMarkdownOptions(collectionsInput, [
          [
            remarkTerms,
            {
              terms,
            },
          ],
        ]),
      },
    }),
    overview: defineRootDocs(collectionsInput, {
      files: [
        'README.md',
      ],
      remarkPlugins: [
        [
          remarkSections,
          {
            drop: [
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
  };
};

export type { SiteSource };
export { createSiteSource };
