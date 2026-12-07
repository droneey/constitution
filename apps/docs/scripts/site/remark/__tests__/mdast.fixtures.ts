import type { Nodes, Root } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

export const stripPositions = <TNode extends Nodes>(tree: TNode): TNode => {
  visit(tree, (node) => {
    Reflect.deleteProperty(node, 'position');
  });

  return tree;
};

export const parseTree = (markdown: string): Root => stripPositions(fromMarkdown(markdown));
