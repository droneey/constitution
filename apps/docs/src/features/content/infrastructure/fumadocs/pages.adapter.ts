import type { ReactNode } from 'react';

import type { LoaderPlugin } from 'fumadocs-core/source';

import { DOCS_ROUTE } from '#/shared/constants';

interface MarkdownPage {
  data: {
    getText: (kind: 'processed') => Promise<string>;
    title: string;
  };
  url: string;
}

interface SitePaths {
  readonly resolveCollectionPath: (sitePath: string) => string;
  readonly serveUnderSitePaths: <
    TSource extends {
      files: {
        path: string;
      }[];
    },
  >(
    source: TSource,
    resolveSitePath: (collectionPath: string) => string,
  ) => TSource;
}

const createSitePaths = (): SitePaths => {
  const collectionPathsBySitePath = new Map<string, string>();

  return {
    resolveCollectionPath: (sitePath) => collectionPathsBySitePath.get(sitePath) ?? sitePath,
    serveUnderSitePaths: (source, resolveSitePath) => ({
      ...source,
      files: source.files.map((file) => {
        const sitePath = resolveSitePath(file.path);

        collectionPathsBySitePath.set(sitePath, file.path);

        return {
          ...file,
          path: sitePath,
        };
      }),
    }),
  };
};

// Why: the sidebar writes a link by its address, which the loader leaves off the base it serves its
// pages under.
const createLinksPlugin = (servedBase: string): LoaderPlugin => ({
  // Stryker disable next-line StringLiteral: the name only labels the plugin in fumadocs' diagnostics
  name: 'links-under-site-base',
  transformPageTree: {
    file: (node) =>
      node.url.startsWith(DOCS_ROUTE)
        ? {
            ...node,
            url: `${servedBase}${node.url.slice(1)}`,
          }
        : node,
  },
});

// Why: no plugin renders a name,
// so the loader keeps each as the text the page or the sidebar gives.
const convertNameToText = (name: ReactNode): string => String(name);

const readPageMarkdown = async (
  page: MarkdownPage,
): Promise<string> => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`;

export { convertNameToText, createLinksPlugin, createSitePaths, readPageMarkdown };
