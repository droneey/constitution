import type { YamlValue } from '@droneey/constitution-model';
import { Document, isAlias, isCollection, isMap, isNode, isSeq } from 'yaml';

import type { Span } from '../../domain/splice/value-objects';

const INDENT_SPACES = 2;

// Why: a line is never folded, so a long text stays one scalar on one line.
const WRITE_OPTIONS = {
  indent: INDENT_SPACES,
  lineWidth: 0,
} as const;

// Why: the tree goes to the package as maps, never a plain object,
// so its key order is its own whatever the keys.
const convertToNative = (node: YamlValue): unknown => {
  if (Array.isArray(node)) {
    return node.map(convertToNative);
  }

  if (node instanceof Map) {
    return new Map(
      node.entries().map(([key, child]) => [
        key,
        convertToNative(child),
      ]),
    );
  }

  return typeof node === 'object' && 'tag' in node ? convertToNative(node.value) : node;
};

const write = (setting: YamlValue): string =>
  new Document(convertToNative(setting)).toString(WRITE_OPTIONS);

// Why: an alias, an anchor or a flow collection on an edit's path cannot be spliced
// without writing it again.
const checkIsBlocked = (node: unknown): boolean =>
  isAlias(node) ||
  (isCollection(node) && node.flow === true) ||
  (isNode(node) && typeof node.anchor === 'string');

// Why: the package leaves a node's range out as `null` or `undefined`, so both read as no span.
const readSpan = (node: unknown): Span | undefined => {
  const range = (isNode(node) ? node.range : undefined) ?? undefined;

  return range === undefined
    ? undefined
    : {
        end: range[1],
        start: range[0],
      };
};

// Why: a block collection's range runs past its last line, so its last mark ends its last value;
// a flow collection ends at its own bracket.
const findLastEnd = (node: unknown): number | undefined => {
  if (isMap(node) && !node.flow) {
    const pair = node.items.at(-1);

    // Stryker disable next-line OptionalChaining: a block map holds a pair at least, an empty map being a flow one
    return findLastEnd(pair?.value ?? pair?.key);
  }

  return isSeq(node) && !node.flow ? findLastEnd(node.items.at(-1)) : readSpan(node)?.end;
};

const YamlTree = {
  checkIsBlocked,
  findLastEnd,
  readSpan,
  write,
};

export { INDENT_SPACES, YamlTree };
