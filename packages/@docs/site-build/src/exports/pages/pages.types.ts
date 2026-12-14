import type { CompiledMDXProperties } from 'fumadocs-mdx';

import type { BookPage } from '#/features/site';

/** the book's pages, built in memory from the model, each with the loader of its compiled body */
declare const pages: readonly (BookPage & {
  readonly body: () => Promise<CompiledMDXProperties>;
})[];

export { pages };
