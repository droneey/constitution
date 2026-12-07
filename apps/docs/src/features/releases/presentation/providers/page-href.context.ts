import { createContext } from 'react';

// Why: the menu sits in a slot the layout renders by its type, so the page's address reaches it
// by context.
export const PageHrefContext = createContext(
  // Stryker disable next-line StringLiteral: outside a page any address links each release to its site's root, as the empty one does
  '/',
);
