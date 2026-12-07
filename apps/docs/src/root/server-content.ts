import type {
  FindPage,
  FindPageMarkdown,
  ListPages,
  ReadLlmsIndex,
  ReadLlmsText,
  ReadNavigation,
  ReadSearchIndex,
} from '#/features/content';
import {
  createFindPage,
  createFindPageMarkdown,
  createListPages,
  createReadLlmsIndex,
  createReadLlmsText,
  createReadNavigation,
  createReadSearchIndex,
} from '#/features/content';
import { createFumadocsSite } from '#/features/content/infrastructure/fumadocs';
import * as collections from '#collections/server';
import layout from '#site/layout';
import book from '#site/pages';

interface ServerContent {
  readonly findPage: FindPage;
  readonly findPageMarkdown: FindPageMarkdown;
  readonly listPages: ListPages;
  readonly readLlmsIndex: ReadLlmsIndex;
  readonly readLlmsText: ReadLlmsText;
  readonly readNavigation: ReadNavigation;
  readonly readSearchIndex: ReadSearchIndex;
}

declare module '@tanstack/react-router' {
  interface Register {
    server: {
      requestContext: ServerContent;
    };
  }
}

const createServerContent = (servedBase: string): ServerContent => {
  const site = createFumadocsSite({
    book,
    collections,
    layout,
    servedBase,
  });

  return {
    findPage: createFindPage(site),
    findPageMarkdown: createFindPageMarkdown(site),
    listPages: createListPages(site),
    readLlmsIndex: createReadLlmsIndex(site),
    readLlmsText: createReadLlmsText(site),
    readNavigation: createReadNavigation(site),
    readSearchIndex: createReadSearchIndex(site),
  };
};

export type { ServerContent };
export { createServerContent };
