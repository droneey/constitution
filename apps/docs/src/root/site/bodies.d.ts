import type { CompiledMDXProperties } from 'fumadocs-mdx';

// Why: served by the site-modules Vite plugin, each body compiled from a page of the book.
declare const bodies: Readonly<Record<string, () => Promise<CompiledMDXProperties>>>;

export default bodies;
