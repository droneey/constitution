import type { Code, Nodes, Root, RootContent } from 'mdast';
import { toString as plainText } from 'mdast-util-to-string';
import { visit } from 'unist-util-visit';

const attributeOf = (node: Nodes, name: string): unknown =>
  node.data?.hProperties?.[`data-${name}`];

const partOf = (tree: Nodes, name: string): Nodes | undefined => {
  const parts: Nodes[] = [];

  visit(tree, (node) => {
    if (attributeOf(node, name) !== undefined) {
      parts.push(node);
    }
  });

  return parts[0];
};

const idOf = (card: Nodes): string => {
  const heading = partOf(card, 'rule');
  const ids: string[] = [];

  if (heading !== undefined) {
    visit(heading, 'inlineCode', (node) => {
      ids.push(node.value);
    });
  }

  return ids.join('');
};

const isAuthored = (node: RootContent): boolean =>
  Object.keys(node.data?.hProperties ?? {}).length === 0;

interface CardOutline {
  readonly body: readonly string[];
  readonly rule: string;
}

const outlineOf = (tree: Root): ReadonlyArray<CardOutline | string> =>
  tree.children.map((node) =>
    node.type === 'ruleCard'
      ? {
          body: node.children.filter(isAuthored).map((child) => plainText(child)),
          rule: idOf(node),
        }
      : plainText(node),
  );

const codeMetasOf = (tree: Root): readonly Code['meta'][] => {
  const metas: Code['meta'][] = [];

  visit(tree, 'code', (node) => {
    metas.push(node.meta);
  });

  return metas;
};

export { codeMetasOf, outlineOf };
