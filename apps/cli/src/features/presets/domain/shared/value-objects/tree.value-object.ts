import type { YamlMap, YamlTagged, YamlValue } from '@droneey/constitution-model';
import { KEYED_ITEM_TAG } from '@droneey/constitution-model';

interface KeyedItem {
  readonly equals: string;
  readonly field: string;
  readonly item: YamlMap;
}

const checkIsTagged = (node: YamlValue): node is YamlTagged =>
  typeof node === 'object' && !Array.isArray(node) && !(node instanceof Map);

const readAsTagged = (node: YamlValue): YamlTagged | undefined =>
  checkIsTagged(node) ? node : undefined;

const readKeyedItem = (node: YamlValue): KeyedItem | undefined => {
  const tagged = readAsTagged(node);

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

const materialize = (node: YamlValue): YamlValue => {
  const keyed = readKeyedItem(node);

  if (keyed !== undefined) {
    return materialize(keyed.item);
  }

  if (Array.isArray(node)) {
    return node.map(materialize);
  }

  return node instanceof Map
    ? new Map(
        [
          ...node,
        ].map(([key, child]) => [
          key,
          materialize(child),
        ]),
      )
    : node;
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
  if (Array.isArray(left)) {
    return Array.isArray(right) && checkAreListsEqual(left, right, checkIsEqual);
  }

  if (left instanceof Map) {
    return (
      right instanceof Map &&
      [
        ...left,
      ].every(([key, child]) => right.has(key) && checkIsEqual(child, right.get(key))) &&
      left.size === right.size
    );
  }

  const leftTagged = readAsTagged(left);

  if (leftTagged !== undefined) {
    const rightTagged = readAsTagged(right);

    return (
      rightTagged !== undefined &&
      leftTagged.tag === rightTagged.tag &&
      checkIsEqual(leftTagged.value, rightTagged.value)
    );
  }

  return left === right;
};

// Why: a plain object built with no prototype keeps every key, `__proto__` and `constructor` included.
const convertToPlain = (node: YamlValue): unknown => {
  if (Array.isArray(node)) {
    return node.map(convertToPlain);
  }

  if (node instanceof Map) {
    const plain: Record<string, unknown> = Object.create(null);

    for (const [key, child] of node) {
      plain[key] = convertToPlain(child);
    }

    return plain;
  }

  const tagged = readAsTagged(node);

  if (tagged !== undefined) {
    return convertToPlain(tagged.value);
  }

  return node;
};

const convertFromPlain = (plain: unknown): YamlValue => {
  if (Array.isArray(plain)) {
    return plain.map(convertFromPlain);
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
        convertFromPlain(child),
      ]),
    );
  }

  return undefined;
};

const Tree = {
  checkIsEqual,
  convertFromPlain,
  materialize,
  readKeyedItem,
  convertToPlain,
};

export type { KeyedItem };
export { Tree };
