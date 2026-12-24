import type { CompiledMDXProperties } from 'fumadocs-mdx';

import {
  createFindPage,
  createFindPageMarkdown,
  createListPages,
  createReadLlmsIndex,
  createReadLlmsText,
  createReadNavigation,
  createReadSearchIndex,
} from '#/features/content';
import { createPageReaderFake } from '#/features/content/application/contracts/__tests__/page-reader.fake';
import { createSiteExportFake } from '#/features/content/application/contracts/__tests__/site-export.fake';
import type { MdxBodies } from '#/libs/mdx-bodies';
import { createMdxBodies } from '#/libs/mdx-bodies';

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

export const createContentFake = () => {
  const reader = createPageReaderFake();

  return {
    findPage: createFindPage(reader),
    mdxBodies: createMdxBodiesFake(),
    readNavigation: createReadNavigation(reader),
  };
};

export const createSiteContentFake = () => {
  const { findPage, readNavigation } = createContentFake();
  const site = createSiteExportFake();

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
