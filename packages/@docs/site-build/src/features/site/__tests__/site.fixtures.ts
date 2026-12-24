import type { SiteLayout } from '../domain/layout/types';
import type { BookPage, BookTerm } from '../domain/page/types';

export const createBookPageFixture = (overrides: Partial<BookPage> = {}): BookPage => ({
  description: 'The rules of code.',
  markdown: '# Code\n\nThe rules of code.\n',
  path: 'core/_code.md',
  slugs: [
    'core:code',
  ],
  title: 'Code',
  ...overrides,
});

export const createBookTermFixture = (overrides: Partial<BookTerm> = {}): BookTerm => ({
  address: '/docs/core:code#unit',
  admitted: [],
  definition: 'A **unit** is a folder.',
  kindOf: 'folder',
  place: 'core:code',
  preferred: 'unit',
  ...overrides,
});

export const emptyLayoutFixture: SiteLayout = {
  documents: {},
  folders: [],
  glossary: 'glossary',
  quickStart: 'quick-start',
};
