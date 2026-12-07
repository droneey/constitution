import type { CompiledMDXProperties } from 'fumadocs-mdx';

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
import {
  createNavigationFixture,
  createPagesFixture,
} from '#/features/content/__tests__/content.fixtures';
import { createPageReaderFake } from '#/features/content/application/contracts/__tests__/page-reader.fake';
import { createSiteExportFake } from '#/features/content/application/contracts/__tests__/site-export.fake';
import type { MdxBodies } from '#/libs/mdx-bodies';
import { createMdxBodies } from '#/libs/mdx-bodies';

interface SiteContentFake {
  readonly findPage: FindPage;
  readonly findPageMarkdown: FindPageMarkdown;
  readonly listPages: ListPages;
  readonly readLlmsIndex: ReadLlmsIndex;
  readonly readLlmsText: ReadLlmsText;
  readonly readNavigation: ReadNavigation;
  readonly readSearchIndex: ReadSearchIndex;
}

interface ContentFake {
  readonly findPage: FindPage;
  readonly mdxBodies: MdxBodies;
  readonly readNavigation: ReadNavigation;
}

const createCompiledBody = (title: string): CompiledMDXProperties => ({
  default: ({ components }) => {
    const Anchor = components?.a ?? 'a';

    return (
      <p>
        {title}: every rule has <Anchor href='/docs/core/placement'>one home</Anchor>.
      </p>
    );
  },
  frontmatter: {},
  structuredData: {
    contents: [],
    headings: [],
  },
  toc: [
    {
      depth: 2,
      title: 'Placement',
      url: '#placement',
    },
  ],
});

const createMdxBodiesFake = (): MdxBodies =>
  createMdxBodies({
    guide: {
      raw: {
        './guides/write-a-book.md': () => Promise.resolve(createCompiledBody('Write a book')),
      },
    },
    overview: {
      raw: {
        './README.md': () => Promise.resolve(createCompiledBody('Overview')),
      },
    },
  });

export const createContentFake = (): ContentFake => {
  const reader = createPageReaderFake({
    navigation: createNavigationFixture(),
    pages: createPagesFixture(),
  });

  return {
    findPage: createFindPage(reader),
    mdxBodies: createMdxBodiesFake(),
    readNavigation: createReadNavigation(reader),
  };
};

export const createSiteContentFake = (): SiteContentFake => {
  const { findPage, readNavigation } = createContentFake();
  const site = createSiteExportFake(createPagesFixture());

  return {
    findPage,
    findPageMarkdown: createFindPageMarkdown(site),
    listPages: createListPages(site),
    readLlmsIndex: createReadLlmsIndex(site),
    readLlmsText: createReadLlmsText(site),
    readNavigation,
    readSearchIndex: createReadSearchIndex(site),
  };
};
