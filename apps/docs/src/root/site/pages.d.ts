import type { BookPage } from '#/features/content/infrastructure/fumadocs';

// Why: served by the site-modules Vite plugin from the book's pages,
// built in memory from the model.
declare const pages: readonly BookPage[];

export default pages;
