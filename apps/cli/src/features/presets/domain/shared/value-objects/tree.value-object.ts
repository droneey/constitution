import type { YamlMap, YamlTagged, YamlValue } from '@droneey/constitution-model';
import { KEYED_ITEM_TAG } from '@droneey/constitution-model';

/** The tag the model keeps on a leaf, or a whole file, a book writes `!default`. */
const DEFAULT_TAG = 'default';

/** A list item a setting key `<list>[<field>=<equals>]` made: its key's field, the value it equals, and the item. */
interface KeyedItem {
  readonly equals: string;
  readonly field: string;
  readonly item: YamlMap;
}

const checkIsTagged = (node: YamlValue): node is YamlTagged =>
  typeof node === 'object' && !Array.isArray(node) && !(node instanceof Map);

const asTagged = (node: YamlValue): YamlTagged | undefined =>
  checkIsTagged(node) ? node : undefined;

const readDefault = (node: YamlValue): YamlTagged | undefined => {
  const tagged = asTagged(node);

  return tagged?.tag === DEFAULT_TAG ? tagged : undefined;
};

const readKeyedItem = (node: YamlValue): KeyedItem | undefined => {
  const tagged = asTagged(node);

  if (tagged?.tag !== KEYED_ITEM_TAG || !(tagged.value instanceof Map)) {
    return;
  }

  const field = tagged.value.get('field');
  const keyed = tagged.value.get('item');

  return typeof field === 'string' && keyed instanceof Map
    ? {
        equals: String(keyed.get(field)),
        field,
        item: keyed,
      }
    : undefined;
};

// Why: a file holds what the books set with every `!default` written as its value and every keyed item as its item.
const materialize = (node: YamlValue): YamlValue => {
  const keyed = readKeyedItem(node);

  if (keyed !== undefined) {
    return materialize(keyed.item);
  }

  if (Array.isArray(node)) {
    return node.map(materialize);
  }

  if (node instanceof Map) {
    return new Map(
      [
        ...node,
      ].map(([key, child]) => [
        key,
        materialize(child),
      ]),
    );
  }

  const tagged = asTagged(node);

  return tagged?.tag === DEFAULT_TAG ? materialize(tagged.value) : node;
};

const checkAreListsEqual = (
  left: readonly YamlValue[],
  right: readonly YamlValue[],
  checkIsItemEqual: (one: YamlValue, other: YamlValue) => boolean,
): boolean =>
  left.length === right.length &&
  left.every((listed, index) => checkIsItemEqual(listed, right[index]));

// Why: a map's keys are a set, so two maps holding the same keys in another order are equal; a list keeps its order.
const checkIsEqual = (left: YamlValue, right: YamlValue): boolean => {
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) && Array.isArray(right) && checkAreListsEqual(left, right, checkIsEqual)
    );
  }

  if (left instanceof Map || right instanceof Map) {
    return (
      left instanceof Map &&
      right instanceof Map &&
      left.size === right.size &&
      [
        ...left,
      ].every(([key, child]) => right.has(key) && checkIsEqual(child, right.get(key)))
    );
  }

  const leftTagged = asTagged(left);
  const rightTagged = asTagged(right);

  if (leftTagged !== undefined || rightTagged !== undefined) {
    return (
      leftTagged?.tag === rightTagged?.tag &&
      leftTagged !== undefined &&
      rightTagged !== undefined &&
      checkIsEqual(leftTagged.value, rightTagged.value)
    );
  }

  return left === right;
};

// Why: a plain object built with no prototype keeps every key, `__proto__` and `constructor` included.
const toPlain = (node: YamlValue): unknown => {
  if (Array.isArray(node)) {
    return node.map(toPlain);
  }

  if (node instanceof Map) {
    const plain: Record<string, unknown> = Object.create(null);

    for (const [key, child] of node) {
      plain[key] = toPlain(child);
    }

    return plain;
  }

  const tagged = asTagged(node);

  if (tagged !== undefined) {
    return toPlain(tagged.value);
  }

  return node;
};

const fromPlain = (plain: unknown): YamlValue => {
  if (Array.isArray(plain)) {
    return plain.map(fromPlain);
  }

  if (typeof plain === 'string' || typeof plain === 'number' || typeof plain === 'boolean') {
    return plain;
  }

  if (typeof plain === 'bigint') {
    return Number(plain);
  }

  if (plain instanceof Date) {
    return plain.toISOString();
  }

  if (typeof plain === 'object' && plain !== null) {
    return new Map(
      Object.entries(plain).map(([key, child]) => [
        key,
        fromPlain(child),
      ]),
    );
  }

  return undefined;
};

const Tree = {
  checkIsEqual,
  fromPlain,
  materialize,
  readDefault,
  readKeyedItem,
  toPlain,
};

export type { KeyedItem };
export { DEFAULT_TAG, Tree };
