import type { CompiledMDXProperties } from 'fumadocs-mdx';

/** the loader of each page's compiled body, by the page's path */
declare const bodies: Readonly<Record<string, () => Promise<CompiledMDXProperties>>>;

export { bodies };
