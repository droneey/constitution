import type { RehypeCodeOptions } from 'fumadocs-core/mdx-plugins';
import type { MDXPresetOptions } from 'fumadocs-mdx/config';
import { applyMdxPreset, defineConfig, defineDocs } from 'fumadocs-mdx/config';
import type { PluggableList } from 'unified';
import { z } from 'zod';

import { DOCS_ROUTE } from '#/shared/constants';

import {
  buildBookTerms,
  buildSidebar,
  codeTheme,
  createMarkdownSchema,
  createTokenKindsTransformer,
  DOCUMENTATION_SECTION,
  findDocumentIcon,
  findGuideIcon,
  GLOSSARY,
  ICONS_BY_ADDRESS,
  PSEUDO,
  QUICK_START,
  readRelease,
  readSectionSummary,
  readStandardBook,
  readTagline,
  remarkDiagrams,
  remarkDropHtml,
  remarkDropSummary,
  remarkDropTitle,
  remarkInclude,
  remarkRelease,
  remarkRepoLinks,
  remarkRuleCards,
  remarkSections,
  remarkTerms,
} from './scripts/site';

const QUICK_START_SECTION = 'Quick start';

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
    createTokenKindsTransformer(),
  ],
} as const;

const createMarkdownPreset = (remarkPlugins: PluggableList): MDXPresetOptions => ({
  rehypeCodeOptions: CODE_OPTIONS,
  /**
   * @throws {SourceError} when the standard book's package names no release version,
   * or an included file or anchor is missing
   */
  remarkPlugins: (plugins) => [
    remarkDropTitle,
    ...remarkPlugins,
    [
      remarkRelease,
      {
        version: readRelease(),
      },
    ],
    remarkDiagrams,
    ...plugins,
  ],
});

// Why: a file of the repository includes others and links them by their paths,
// which its page turns into addresses.
const createMarkdownOptions = (remarkPlugins: PluggableList): ReturnType<typeof applyMdxPreset> =>
  applyMdxPreset(
    createMarkdownPreset([
      ...remarkPlugins,
      remarkInclude,
      [
        remarkRepoLinks,
        {
          baseUrl: DOCS_ROUTE,
        },
      ],
    ]),
  );

const guide = defineDocs({
  dir: '../../docs',
  docs: {
    async: true,
    files: [
      '**/*.md',
    ],
    postprocess: {
      includeProcessedMarkdown: true,
    },
    schema: createMarkdownSchema(findGuideIcon),
    mdxOptions: createMarkdownOptions([
      [
        remarkTerms,
        {
          terms: buildBookTerms(readStandardBook(), DOCS_ROUTE),
        },
      ],
    ]),
  },
});

const overview = defineDocs({
  dir: '../..',
  // Why: the repository's root holds no sidebar, only the README and the tools' configurations.
  meta: {
    files: [
      'meta.json',
    ],
  },
  docs: {
    async: true,
    files: [
      'README.md',
    ],
    postprocess: {
      includeProcessedMarkdown: true,
    },
    /** @throws {SourceError} when the brand holds no tagline */
    schema: (context) =>
      createMarkdownSchema(() => ICONS_BY_ADDRESS[''])(context).extend({
        description: z.string().default(readTagline()),
        title: z.string().default('Overview'),
      }),
    mdxOptions: createMarkdownOptions([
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
    ]),
  },
});

const quickStart = defineDocs({
  dir: '../..',
  meta: {
    files: [
      'meta.json',
    ],
  },
  docs: {
    async: true,
    files: [
      'README.md',
    ],
    postprocess: {
      includeProcessedMarkdown: true,
    },
    schema: (context) =>
      createMarkdownSchema(() => ICONS_BY_ADDRESS[`/${QUICK_START}`])(context).extend({
        description: z.string().default(readSectionSummary(QUICK_START_SECTION) ?? ''),
        title: z.string().default(QUICK_START_SECTION),
      }),
    mdxOptions: createMarkdownOptions([
      [
        remarkSections,
        {
          keep: QUICK_START_SECTION,
        },
      ],
      remarkDropSummary,
      remarkDropHtml,
    ]),
  },
});

const glossary = defineDocs({
  dir: '../..',
  meta: {
    files: [
      'meta.json',
    ],
  },
  docs: {
    async: true,
    files: [
      'PROJECT.md',
    ],
    postprocess: {
      includeProcessedMarkdown: true,
    },
    /** @throws {SourceError} when the README has no Documentation section */
    schema: (context) =>
      createMarkdownSchema(() => ICONS_BY_ADDRESS[`/${GLOSSARY}`])(context).extend({
        description: z.string().default(buildSidebar(DOCS_ROUTE).descriptions.get(GLOSSARY) ?? ''),
        title: z.string().default('Glossary'),
      }),
    mdxOptions: createMarkdownOptions([
      [
        remarkSections,
        {
          keep: 'Glossary',
        },
      ],
    ]),
  },
});

const documents = defineDocs({
  dir: '../..',
  meta: {
    files: [
      'meta.json',
    ],
  },
  docs: {
    async: true,
    files: [
      'CONTRIBUTING.md',
      'DECISIONS.md',
    ],
    postprocess: {
      includeProcessedMarkdown: true,
    },
    schema: createMarkdownSchema(findDocumentIcon),
    mdxOptions: createMarkdownOptions([]),
  },
});

export { documents, glossary, guide, overview, quickStart };

// Why: only the book's pages, which the `createSiteModules` Vite plugin serves from memory,
// are compiled with no collection; they hold no file to include or link by path,
// since the model writes the site's addresses into them.
export default defineConfig({
  mdxOptions: createMarkdownPreset([
    remarkRuleCards,
  ]),
});
