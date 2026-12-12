import type { SiteLayout } from '#/shared/types';

// Why: served by the site-modules Vite plugin,
// built from the repository's README when the site is built.
declare const layout: SiteLayout;

export default layout;
