import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import type { Heading, Parent, Root } from 'mdast';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

const dropHtml = (parent: Parent): void => {
  parent.children = parent.children.filter((child) => child.type !== 'html');

  for (const child of parent.children) {
    if ('children' in child) {
      dropHtml(child);
    }
  }
};

const trimSpaceLeftByHtml = (heading: Heading): void => {
  const first = heading.children.at(0);
  const last = heading.children.at(-1);

  if (first?.type === 'text') {
    first.value = first.value.trimStart();
  }

  if (last?.type === 'text') {
    last.value = last.value.trimEnd();
  }
};

const remarkDropHtml =
  () =>
  (tree: Root, file: VFile): void => {
    visit(tree, 'html', (html) => {
      replaceSource(file, html, '');
    });
    dropHtml(tree);
    visit(tree, 'heading', (heading) => {
      trimSpaceLeftByHtml(heading);
      replaceSource(file, heading, (source) =>
        source
          .stringify(heading)
          .replace(/^(#+) +/, '$1 ')
          .trimEnd(),
      );
    });
  };

export { remarkDropHtml };
