import type { SiteLayout } from '@droneey/docs-site-modules';

// Why: served by the site-modules Vite plugin,
// built from the repository's README when the site is built.
declare const layout: SiteLayout;

export default layout;
