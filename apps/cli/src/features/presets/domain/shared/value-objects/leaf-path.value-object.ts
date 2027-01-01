import type { YamlValue } from '@droneey/constitution-model';

import { Tree } from './tree.value-object';

type Segment =
  | {
      readonly key: string;
    }
  | {
      readonly field: string;
      readonly equals: string;
    }
  | {
      readonly item: YamlValue;
    };

type KeyedSegment = Extract<
  Segment,
  {
    readonly field: string;
  }
>;

type LeafPath = readonly Segment[];

enum FindStatus {
  Found = 'found',
  Missing = 'missing',
}

type Found =
  | {
      readonly status: FindStatus.Missing;
    }
  | {
      readonly status: FindStatus.Found;
      readonly value: YamlValue;
    };

const notFound = {
  status: FindStatus.Missing,
} satisfies Found;

// Why: a segment is written with its fields in one order, `k`, then `f` and `v`, then `i`,
// so equal paths give one text.
const writeSegment = (segment: Segment): unknown => {
  if ('key' in segment) {
    return {
      k: segment.key,
    };
  }

  if ('field' in segment) {
    return {
      f: segment.field,
      v: segment.equals,
    };
  }

  return {
    i: Tree.convertToPlain(segment.item),
  };
};

const write = (path: LeafPath): unknown => path.map(writeSegment);

const writeKey = (path: LeafPath): string => JSON.stringify(write(path));

const checkIsKeyedMatch = (listed: YamlValue, segment: KeyedSegment): boolean =>
  listed instanceof Map &&
  listed.has(segment.field) &&
  String(listed.get(segment.field)) === segment.equals;

// Why: a step into a list finds a keyed item by its key, the first one, as a tool reads it.
const step = (node: YamlValue, segment: Segment): Found => {
  if ('key' in segment) {
    return node instanceof Map && node.has(segment.key)
      ? {
          status: FindStatus.Found,
          value: node.get(segment.key),
        }
      : notFound;
  }

  if (!Array.isArray(node)) {
    return notFound;
  }

  const listed =
    'field' in segment
      ? node.find((each) => checkIsKeyedMatch(each, segment))
      : node.find((each) => Tree.checkIsEqual(each, segment.item));

  return listed === undefined
    ? notFound
    : {
        status: FindStatus.Found,
        value: listed,
      };
};

const find = (tree: YamlValue, path: LeafPath): Found =>
  path.reduce<Found>(
    // Stryker disable next-line ConditionalExpression: a step from a missing node finds nothing too, so stopping early only saves steps
    (found, segment) => (found.status === FindStatus.Found ? step(found.value, segment) : found),
    {
      status: FindStatus.Found,
      value: tree,
    },
  );

const findValue = (tree: YamlValue, path: LeafPath): YamlValue => {
  const found = find(tree, path);

  // Stryker disable next-line ConditionalExpression: a missing leaf has no value to give
  return found.status === FindStatus.Found ? found.value : undefined;
};

const checkIsItem = (path: LeafPath): boolean => {
  const last = path.at(-1);

  return last !== undefined && 'item' in last;
};

interface PathStart {
  readonly path: LeafPath;
  readonly start: LeafPath;
}

const checkStartsWith = ({ path, start }: PathStart): boolean =>
  start.length <= path.length &&
  start.every(
    (segment, index) =>
      writeKey([
        segment,
      ]) ===
      writeKey([
        path[index] ?? segment,
      ]),
  );

const LeafPath = {
  checkIsItem,
  checkIsKeyedMatch,
  checkStartsWith,
  find,
  findValue,
  write,
  writeKey,
};

export type { KeyedSegment, Segment };
export { FindStatus, LeafPath };
