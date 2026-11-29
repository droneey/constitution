import type { YamlValue } from '@droneey/constitution-model';
import type { Node, ParseError } from 'jsonc-parser';
import { parseTree } from 'jsonc-parser';

import { Tree } from '../../domain/shared/value-objects';
import { TextLines } from '../../domain/splice/value-objects';

const INDENT_WIDTH = 2;

const INDENT = /^([ \t]+)\S/m;

const readNode = (node: Node): YamlValue => {
  if (node.type === 'object') {
    return new Map(
      // Why: a text with errors is refused before, so every property holds its key and its value.
      (node.children ?? []).map((property) => {
        const [key, child] = property.children ?? [];

        return [
          String(key?.value),
          child === undefined ? undefined : readNode(child),
        ];
      }),
    );
  }

  if (node.type === 'array') {
    return (node.children ?? []).map(readNode);
  }

  return Tree.fromPlain(node.value);
};

const parseNode = (text: string): Node | undefined => {
  const errors: ParseError[] = [];
  const node = parseTree(text, errors, {
    allowTrailingComma: true,
  });

  return errors.length > 0 ? undefined : node;
};

/** How a file lays its JSON out: one indent step and its end of line. */
interface Layout {
  readonly lineEnd: string;
  readonly unit: string;
}

const readLayout = (text: string): Layout => ({
  lineEnd: TextLines.readLineEnd(text),
  unit: INDENT.exec(text)?.[1] ?? ' '.repeat(INDENT_WIDTH),
});

// Why: the walk writes what `JSON.stringify(tree, null, 2)` writes, keeping the tree's key order whatever the keys,
// from an indent, so a value set inside a file takes the file's own layout.
const write = (
  node: YamlValue,
  at: {
    indent: string;
    layout: Layout;
  },
): string | undefined => {
  const inner = {
    indent: `${at.indent}${at.layout.unit}`,
    layout: at.layout,
  };
  const { lineEnd } = at.layout;

  if (Array.isArray(node)) {
    const items = node.map((each) => write(each, inner));

    if (items.some((each) => each === undefined)) {
      return;
    }

    return items.length === 0
      ? '[]'
      : `[${lineEnd}${items.map((each) => `${inner.indent}${each}`).join(`,${lineEnd}`)}${lineEnd}${at.indent}]`;
  }

  if (node instanceof Map) {
    const entries = [
      ...node,
    ].map(([key, child]) => [
      key,
      write(child, inner),
    ]);

    if (entries.some(([, each]) => each === undefined)) {
      return;
    }

    return entries.length === 0
      ? '{}'
      : `{${lineEnd}${entries.map(([key, each]) => `${inner.indent}${JSON.stringify(key)}: ${each}`).join(`,${lineEnd}`)}${lineEnd}${at.indent}}`;
  }

  if (typeof node === 'object' && 'tag' in node) {
    return write(node.value, at);
  }

  if (typeof node === 'number' && !Number.isFinite(node)) {
    return;
  }

  return node === undefined ? 'null' : JSON.stringify(node);
};

const defaultLayout: Layout = {
  lineEnd: '\n',
  unit: ' '.repeat(INDENT_WIDTH),
};

const JsonTree = {
  defaultLayout,
  parseNode,
  readLayout,
  readNode,
  write,
};

export type { Layout };
export { JsonTree };
