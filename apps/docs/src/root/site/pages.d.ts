import type { BookPage } from '@droneey/docs-site-modules';
import type { CompiledMDXProperties } from 'fumadocs-mdx';

// Why: served by the site-modules Vite plugin from the book's pages,
// built in memory from the model.
declare const pages: readonly (BookPage & {
  readonly body: () => Promise<CompiledMDXProperties>;
})[];

export default pages;
