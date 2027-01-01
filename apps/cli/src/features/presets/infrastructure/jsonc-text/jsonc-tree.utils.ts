import type { YamlValue } from '@droneey/constitution-model';
import type { Node, ParseError } from 'jsonc-parser';
import { parseTree, visit } from 'jsonc-parser';

import type { Span } from '../../domain/splice/value-objects';
import { TextLines } from '../../domain/splice/value-objects';

const INDENT_SPACES = 2;

const INDENT = /^([ \t]+)\S/m;

// Stryker disable next-line ArrayDeclaration: only an object, an array or a property is asked for its children, and each holds them
const readChildren = (node: Node): readonly Node[] => node.children ?? [];

// Stryker disable next-line OptionalChaining: a property of a text without errors always holds its key
const readKey = (property: Node): string => String(readChildren(property)[0]?.value);

const readValueNode = (node: Node): Node =>
  node.type === 'property' ? (readChildren(node)[1] ?? node) : node;

// Why: a tree spells JSON's `null` as no value.
const readScalar = (scalar: unknown): YamlValue =>
  typeof scalar === 'string' || typeof scalar === 'number' || typeof scalar === 'boolean'
    ? scalar
    : undefined;

const readNode = (node: Node): YamlValue => {
  if (node.type === 'object') {
    return new Map(
      readChildren(node).map((property) => [
        readKey(property),
        readNode(readValueNode(property)),
      ]),
    );
  }

  if (node.type === 'array') {
    return readChildren(node).map(readNode);
  }

  return readScalar(node.value);
};

const parseNode = (text: string): Node | undefined => {
  const errors: ParseError[] = [];
  const node = parseTree(text, errors, {
    allowTrailingComma: true,
  });

  return errors.length > 0 ? undefined : node;
};

interface Layout {
  readonly lineEnd: string;
  readonly unit: string;
}

const readLayout = (text: string): Layout => ({
  lineEnd: TextLines.readLineEnd(text),
  unit: INDENT.exec(text)?.[1] ?? ' '.repeat(INDENT_SPACES),
});

// Why: the walk writes what `JSON.stringify(tree, null, 2)` writes,
// keeping the tree's key order whatever the keys, from an indent,
// so a value set inside a file takes the file's own layout.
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

    const listed = items.map((each) => `${inner.indent}${each}`).join(`,${lineEnd}`);

    return items.length === 0 ? '[]' : `[${lineEnd}${listed}${lineEnd}${at.indent}]`;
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

    const listed = entries
      .map(([key, each]) => `${inner.indent}${JSON.stringify(key)}: ${each}`)
      .join(`,${lineEnd}`);

    return entries.length === 0 ? '{}' : `{${lineEnd}${listed}${lineEnd}${at.indent}}`;
  }

  if (typeof node === 'object' && 'tag' in node) {
    return write(node.value, at);
  }

  if (typeof node === 'number' && !Number.isFinite(node)) {
    return;
  }

  return node === undefined ? 'null' : JSON.stringify(node);
};

const defaultLayout = {
  lineEnd: '\n',
  unit: ' '.repeat(INDENT_SPACES),
} satisfies Layout;

// Why: a comment is told by the parser's own tokens, so `/*` inside a string,
// a glob such as `**/*.ts`, is none;
// the scanner reports every comment whatever the commas around it.
const checkHoldsComment = (text: string, span: Span): boolean => {
  let isHeld = false;

  visit(text, {
    onComment: (offset, length) => {
      isHeld ||= offset < span.end && offset + length > span.start;
    },
  });

  return isHeld;
};

const JsonTree = {
  checkHoldsComment,
  defaultLayout,
  parseNode,
  readChildren,
  readKey,
  readLayout,
  readNode,
  readValueNode,
  write,
};

export type { Layout };
export { JsonTree };
