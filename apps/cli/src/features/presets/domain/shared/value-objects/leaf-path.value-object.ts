import type { YamlValue } from '@droneey/constitution-model';

import { Tree } from './tree.value-object';

/** A map's key, `{k}`; a keyed item by its key, `{f, v}`; or a plain list item by its value, `{i}`. */
type Segment =
  | {
      readonly k: string;
    }
  | {
      readonly f: string;
      readonly v: string;
    }
  | {
      readonly i: YamlValue;
    };

/** A keyed item's segment: the field of its key and the value it equals. */
type KeyedSegment = Extract<
  Segment,
  {
    readonly f: string;
  }
>;

/** Where a leaf lies in a file's tree, from its top; the empty path is a whole text. */
type LeafPath = readonly Segment[];

/** A node found at a path: present, with its value, or absent. */
type Found =
  | {
      readonly isFound: false;
    }
  | {
      readonly isFound: true;
      readonly value: YamlValue;
    };

const notFound: Found = {
  isFound: false,
};

// Why: a segment is written with its fields in one order, `k`, then `f` and `v`, then `i`, so equal paths give one text.
const writeSegment = (segment: Segment): unknown => {
  if ('k' in segment) {
    return {
      k: segment.k,
    };
  }

  if ('f' in segment) {
    return {
      f: segment.f,
      v: segment.v,
    };
  }

  return {
    i: Tree.toPlain(segment.i),
  };
};

const readSegment = (plain: unknown): Segment | undefined => {
  if (typeof plain !== 'object' || plain === null) {
    return;
  }

  const k: unknown = Reflect.get(plain, 'k');
  const f: unknown = Reflect.get(plain, 'f');
  const v: unknown = Reflect.get(plain, 'v');

  if (typeof k === 'string') {
    return {
      k,
    };
  }

  if (typeof f === 'string' && typeof v === 'string') {
    return {
      f,
      v,
    };
  }

  return 'i' in plain
    ? {
        i: Tree.fromPlain(Reflect.get(plain, 'i')),
      }
    : undefined;
};

const write = (path: LeafPath): unknown => path.map(writeSegment);

const read = (plain: unknown): LeafPath | undefined => {
  if (!Array.isArray(plain)) {
    return;
  }

  const segments = plain.map(readSegment);

  return segments.every((segment) => segment !== undefined) ? segments : undefined;
};

const writeKey = (path: LeafPath): string => JSON.stringify(write(path));

const checkIsKeyedMatch = (listed: YamlValue, segment: KeyedSegment): boolean =>
  listed instanceof Map && listed.has(segment.f) && String(listed.get(segment.f)) === segment.v;

// Why: a step into a list finds a keyed item by its key, the first one, as a tool reads it.
const step = (node: YamlValue, segment: Segment): Found => {
  if ('k' in segment) {
    return node instanceof Map && node.has(segment.k)
      ? {
          isFound: true,
          value: node.get(segment.k),
        }
      : notFound;
  }

  if (!Array.isArray(node)) {
    return notFound;
  }

  const listed =
    'f' in segment
      ? node.find((each) => checkIsKeyedMatch(each, segment))
      : node.find((each) => Tree.checkIsEqual(each, segment.i));

  return listed === undefined
    ? notFound
    : {
        isFound: true,
        value: listed,
      };
};

const find = (tree: YamlValue, path: LeafPath): Found =>
  path.reduce<Found>((found, segment) => (found.isFound ? step(found.value, segment) : found), {
    isFound: true,
    value: tree,
  });

const checkStartsWith = (path: LeafPath, start: LeafPath): boolean =>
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
  checkIsKeyedMatch,
  checkStartsWith,
  find,
  read,
  readKey: (key: string): LeafPath => read(JSON.parse(key)) ?? [],
  write,
  writeKey,
};

export type { KeyedSegment, Segment };
export { LeafPath };
