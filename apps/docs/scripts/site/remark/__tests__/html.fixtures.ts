import { createElement } from 'react';

import { createMarkdownRenderer } from 'fumadocs-core/content/md';
import { remarkGfm } from 'fumadocs-core/mdx-plugins/remark-gfm';
import { renderToStaticMarkup } from 'react-dom/server';
import type { PluggableList } from 'unified';

interface MarkdownVariant {
  readonly markdown: string;
  readonly plugins: PluggableList;
}

const renderHtml = ({ markdown, plugins }: MarkdownVariant): string => {
  const { Markdown } = createMarkdownRenderer({
    remarkPlugins: [
      remarkGfm,
      ...plugins,
    ],
  });

  return renderToStaticMarkup(
    createElement(Markdown, {
      // biome-ignore lint/correctness/noChildrenProp: the build code's checks read only .ts files, which hold no JSX
      children: markdown,
    }),
  ).replaceAll('><', '>\n<');
};

export type { MarkdownVariant };

export const renderHtmlVariants = (variants: Readonly<Record<string, MarkdownVariant>>): string =>
  Object.entries(variants)
    .map(([variant, markdownVariant]) => `<!-- ${variant} -->\n${renderHtml(markdownVariant)}`)
    .join('\n\n');
