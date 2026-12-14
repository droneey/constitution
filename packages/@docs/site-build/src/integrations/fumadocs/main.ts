import { createSiteSourceConfig } from '#/root';

/**
 * the fumadocs-mdx collections of the repository's documents and the global config that compiles
 * the book's pages, each with the site's remark plugins
 */
export const siteSource = createSiteSourceConfig;

export type { SiteSource } from '#/root';
