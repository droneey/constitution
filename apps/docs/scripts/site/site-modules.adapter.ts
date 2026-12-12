import type { Plugin } from 'vite';

import { memoizeUntilSucceeded } from '#/libs/once-succeeded';
import { DOCS_ROUTE } from '#/shared/constants';
import type { SiteLayout } from '#/shared/types';

import type { BookPage } from './repository';
import { buildBookPages, buildSiteLayout, readStandardBook } from './repository';
import {
  SITE_BODIES_MODULE,
  SITE_BODY_MODULE,
  SITE_LAYOUT_MODULE,
  SITE_PAGES_MODULE,
} from './site-modules.constants';

interface SiteModulesInput {
  readonly listPages?: () => readonly BookPage[];
  readonly readLayout?: () => SiteLayout;
}

interface SiteModules extends Plugin {
  readonly enforce: 'pre';
  readonly load: (id: string) => string | undefined;
  readonly resolveId: (id: string) => string | undefined;
}

// Why: Vite's mark of a module no file holds,
// which keeps the other plugins from reading it from disk.
const VIRTUAL_MARK = '\0';

// Why: the tab asks the dev server for a module by its id in an address,
// where a `#` would start the fragment.
const formatVirtualId = (name: string): string => `${VIRTUAL_MARK}${name.replace('#', '')}`;

const servedModules = new Set([
  SITE_BODIES_MODULE,
  SITE_LAYOUT_MODULE,
  SITE_PAGES_MODULE,
]);

const formatBodyModule = (path: string): string => `${SITE_BODY_MODULE}${path}`;

const formatBodyImport = (path: string): string =>
  `() => import(${JSON.stringify(formatBodyModule(path))})`;

// Why: the book's pages and the sidebar's layout are built in memory from the repository
// and served as modules no file holds, so the site's program reads no file of the repository;
// fumadocs-mdx compiles a module whose name ends in `.md`
// and that no collection claims with the global `mdxOptions`,
// so each body is compiled by the site's remark plugins as a file would be.
// It runs before Vite's resolver, which would take the names for the site's package imports.
/**
 * @throws {SourceError} when a module is served and `packages/book-standard` is absent,
 * or reading it finds any breach, or the README has no Documentation section
 */
const createSiteModules = ({
  readLayout = () => buildSiteLayout(DOCS_ROUTE),
  listPages = () => buildBookPages(readStandardBook(), DOCS_ROUTE),
}: SiteModulesInput = {}): SiteModules => {
  const readPages = memoizeUntilSucceeded(listPages);
  const readMarkdownsByModule = memoizeUntilSucceeded(
    () =>
      new Map(
        readPages().map(({ markdown, path }) => [
          formatVirtualId(formatBodyModule(path)),
          markdown,
        ]),
      ),
  );
  const modules = new Map<string, () => string>([
    [
      formatVirtualId(SITE_BODIES_MODULE),
      () =>
        `export default {${readPages()
          .map(({ path }) => `${JSON.stringify(`./${path}`)}: ${formatBodyImport(path)}`)
          .join(',')}};`,
    ],
    [
      formatVirtualId(SITE_LAYOUT_MODULE),
      () => `export default ${JSON.stringify(readLayout())};`,
    ],
    [
      formatVirtualId(SITE_PAGES_MODULE),
      () =>
        `export default [${readPages()
          .map((page) => `{...${JSON.stringify(page)}, body: ${formatBodyImport(page.path)}}`)
          .join(',')}];`,
    ],
  ]);

  return {
    enforce: 'pre',
    load: (id) => modules.get(id)?.() ?? readMarkdownsByModule().get(id),
    // Stryker disable next-line StringLiteral: the name only labels the plugin in Vite's diagnostics
    name: 'site-modules',
    resolveId: (id) =>
      servedModules.has(id) || id.startsWith(SITE_BODY_MODULE) ? formatVirtualId(id) : undefined,
  };
};

export { createSiteModules };
