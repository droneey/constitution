import type { RehypeCodeOptions } from 'fumadocs-core/mdx-plugins';
import type { MDXPresetOptions } from 'fumadocs-mdx/config';
import { applyMdxPreset, defineConfig, defineDocs } from 'fumadocs-mdx/config';
import type { PluggableList } from 'unified';
import { z } from 'zod';

import {
  bookTermsOf,
  DOCUMENTATION_SECTION,
  documentIconOf,
  GLOSSARY,
  guideIconOf,
  ICONS_BY_ADDRESS,
  markdownSchema,
  PSEUDO,
  QUICK_START,
  readStandardBook,
  releaseOf,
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
  sectionSummaryOf,
  sidebarOf,
  taglineOf,
} from '#/features/content/infrastructure/fumadocs-mdx';
import { DOCS_ROUTE } from '#/shared/constants';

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
  themes: {
    dark: 'catppuccin-mocha',
    light: 'github-light-high-contrast',
  },
} as const;

const markdownPreset = (remarkPlugins: PluggableList): MDXPresetOptions => ({
  rehypeCodeOptions: CODE_OPTIONS,
  /**
   * @throws {SourceError} when the standard book's package names no release version, or an included file or anchor
   * is missing
   */
  remarkPlugins: (plugins) => [
    remarkDropTitle,
    ...remarkPlugins,
    [
      remarkRelease,
      {
        version: releaseOf(),
      },
    ],
    remarkDiagrams,
    ...plugins,
  ],
});

// Why: a file of the repository includes others and links them by their paths, which its page turns into addresses.
const markdownOptions = (remarkPlugins: PluggableList): ReturnType<typeof applyMdxPreset> =>
  applyMdxPreset(
    markdownPreset([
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
    schema: markdownSchema(guideIconOf),
    mdxOptions: markdownOptions([
      [
        remarkTerms,
        {
          terms: bookTermsOf(readStandardBook(), DOCS_ROUTE),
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
      markdownSchema(() => ICONS_BY_ADDRESS[''])(context).extend({
        description: z.string().default(taglineOf()),
        title: z.string().default('Overview'),
      }),
    mdxOptions: markdownOptions([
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
      markdownSchema(() => ICONS_BY_ADDRESS[`/${QUICK_START}`])(context).extend({
        description: z.string().default(sectionSummaryOf(QUICK_START_SECTION) ?? ''),
        title: z.string().default(QUICK_START_SECTION),
      }),
    mdxOptions: markdownOptions([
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
      markdownSchema(() => ICONS_BY_ADDRESS[`/${GLOSSARY}`])(context).extend({
        description: z.string().default(sidebarOf(DOCS_ROUTE).descriptions.get(GLOSSARY) ?? ''),
        title: z.string().default('Glossary'),
      }),
    mdxOptions: markdownOptions([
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
    schema: markdownSchema(documentIconOf),
    mdxOptions: markdownOptions([]),
  },
});

export { documents, glossary, guide, overview, quickStart };

// Why: only the book's pages, which the `bookModules` Vite plugin serves from memory, are compiled with no collection;
// they hold no file to include or link by path, since the model writes the site's addresses into them.
export default defineConfig({
  mdxOptions: markdownPreset([
    remarkRuleCards,
  ]),
});
