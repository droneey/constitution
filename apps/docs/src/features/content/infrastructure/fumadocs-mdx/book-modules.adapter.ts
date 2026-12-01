import type { Plugin } from 'vite';

import { onceSucceeded } from '#/libs/once-succeeded';
import { DOCS_ROUTE } from '#/shared/constants';

import { BOOK_BODIES_MODULE, BOOK_BODY_MODULE, BOOK_PAGES_MODULE } from './book-modules.constants';
import type { BookPage } from './repository';
import { bookPagesOf, readStandardBook } from './repository';

interface BookModules extends Plugin {
  readonly load: (id: string) => string | undefined;
  readonly resolveId: (id: string) => string | undefined;
}

// Why: Vite's mark of a module no file holds, which keeps the other plugins from reading it from disk.
const VIRTUAL_MARK = '\0';

const bodyModuleOf = (path: string): string => `${BOOK_BODY_MODULE}${path}`;

const bodyImportOf = (path: string): string =>
  `() => import(${JSON.stringify(bodyModuleOf(path))})`;

// Why: the book's pages are built in memory from the model and served as modules no file holds; fumadocs-mdx compiles
// a module whose name ends in `.md` and that no collection claims with the global `mdxOptions`, so each body is
// compiled by the site's remark plugins as a file would be.
/** @throws {SourceError} when a module is served and `packages/book-standard` is absent, or reading it finds any breach */
const bookModules = (
  pagesOf: () => readonly BookPage[] = () => bookPagesOf(readStandardBook(), DOCS_ROUTE),
): BookModules => {
  const pages = onceSucceeded(pagesOf);
  const markdownsByModule = onceSucceeded(
    () =>
      new Map(
        pages().map(({ markdown, path }) => [
          `${VIRTUAL_MARK}${bodyModuleOf(path)}`,
          markdown,
        ]),
      ),
  );
  const modules = new Map<string, () => string>([
    [
      `${VIRTUAL_MARK}${BOOK_BODIES_MODULE}`,
      () =>
        `export default {${pages()
          .map(({ path }) => `${JSON.stringify(`./${path}`)}: ${bodyImportOf(path)}`)
          .join(',')}};`,
    ],
    [
      `${VIRTUAL_MARK}${BOOK_PAGES_MODULE}`,
      () =>
        `export default [${pages()
          .map((page) => `{...${JSON.stringify(page)}, body: ${bodyImportOf(page.path)}}`)
          .join(',')}];`,
    ],
  ]);

  return {
    load: (id) => modules.get(id)?.() ?? markdownsByModule().get(id),
    // Stryker disable next-line StringLiteral: the name only labels the plugin in Vite's diagnostics
    name: 'book-modules',
    resolveId: (id) =>
      id === BOOK_PAGES_MODULE || id === BOOK_BODIES_MODULE || id.startsWith(BOOK_BODY_MODULE)
        ? `${VIRTUAL_MARK}${id}`
        : undefined,
  };
};

export { bookModules };
