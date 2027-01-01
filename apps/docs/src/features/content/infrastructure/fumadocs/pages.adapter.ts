import type { ReactNode } from 'react';

import type { LoaderPlugin } from 'fumadocs-core/source';

import { checkIsDocsAddress } from '#/shared/utils';

interface MarkdownPage {
  data: {
    description: string;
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
      checkIsDocsAddress(node.url)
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

const LINK = /(\]\(|\]: )([^)\s]+)/g;

// Why: the text has lost its summary with its title, and is read as it is,
// so its links carry the site's base themselves and stay in its release.
const createReadPageMarkdown =
  (servedBase: string) =>
  async ({ data: page, url }: MarkdownPage): Promise<string> =>
    [
      `# ${page.title} (${url})`,
      ...(page.description === ''
        ? []
        : [
            `> ${page.description}`,
          ]),
      (await page.getText('processed')).replaceAll(
        LINK,
        (link, opening: string, address: string) =>
          checkIsDocsAddress(address) ? `${opening}${servedBase.slice(0, -1)}${address}` : link,
      ),
    ].join('\n\n');

export { convertNameToText, createLinksPlugin, createReadPageMarkdown, createSitePaths };
