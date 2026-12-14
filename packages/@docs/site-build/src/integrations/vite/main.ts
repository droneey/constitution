import { createSiteModulesPlugin } from '#/root';

/**
 * the Vite plugin that serves the book's pages, their bodies and the sidebar's layout as the
 * modules `./modules/*` declares, built from the repository, and serves the site under the standard
 * book's release
 */
export const siteModules = createSiteModulesPlugin;
