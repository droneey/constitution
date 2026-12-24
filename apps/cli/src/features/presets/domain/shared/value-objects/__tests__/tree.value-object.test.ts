import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { Tree } from '../tree.value-object';
import { readTree } from './tree.fixtures';

describe('Tree.readKeyedItem', () => {
  it('should read the keyed item when the node is one', () => {
    // Act
    const read = Tree.readKeyedItem(readTree('!keyed-item {field: n, item: {n: a}}'));

    // Assert
    expect(read).toStrictEqual({
      equals: 'a',
      field: 'n',
      item: new Map([
        [
          'n',
          'a',
        ],
      ]),
    });
  });

  it.each([
    {
      condition: 'when the field is no text',
      node: '!keyed-item {field: 1, item: {n: a}}',
    },
    {
      condition: 'when the tag holds no map',
      node: '!keyed-item x',
    },
    {
      condition: 'when the node is a map',
      node: '{n: a}',
    },
  ])('should read no keyed item $condition', ({ node }) => {
    // Act
    const read = Tree.readKeyedItem(readTree(node));

    // Assert
    expect(read).toBeUndefined();
  });
});

describe('Tree.materialize', () => {
  it('should write every keyed item as its item when it nests', () => {
    // Arrange
    const tree = readTree('{l: [!keyed-item {field: n, item: {n: a}}, 1], r: !regex x}');

    // Act
    const materialized = Tree.materialize(tree);

    // Assert
    expect(materialized).toStrictEqual(readTree('{l: [{n: a}, 1], r: !regex x}'));
  });
});

describe('Tree.checkIsEqual', () => {
  it.each([
    {
      condition: 'when two maps hold the same keys in another order',
      isEqual: true,
      left: '{a: 1, b: 2}',
      right: '{b: 2, a: 1}',
    },
    {
      condition: 'when a map lacks a key the other holds',
      isEqual: false,
      left: '{a: null}',
      right: '{b: null}',
    },
    {
      condition: 'when a map holds a key more than the other',
      isEqual: false,
      left: '{a: 1}',
      right: '{a: 1, b: 2}',
    },
    {
      condition: 'when two maps differ in one value',
      isEqual: false,
      left: '{a: 1, b: 2}',
      right: '{a: 1, b: 3}',
    },
    {
      condition: 'when a map meets a text',
      isEqual: false,
      left: '{a: 1}',
      right: 'a',
    },
    {
      condition: 'when two lists hold the same items in order',
      isEqual: true,
      left: '[1, 2]',
      right: '[1, 2]',
    },
    {
      condition: 'when two lists hold their items in another order',
      isEqual: false,
      left: '[1, 2, 3]',
      right: '[1, 3, 2]',
    },
    {
      condition: 'when a list holds an item more than the other',
      isEqual: false,
      left: '[1]',
      right: '[1, 2]',
    },
    {
      condition: 'when an empty list meets an empty text',
      isEqual: false,
      left: '[]',
      right: "''",
    },
    {
      condition: 'when two tagged nodes hold one tag and value',
      isEqual: true,
      left: '!t a',
      right: '!t a',
    },
    {
      condition: 'when a tagged node meets its value',
      isEqual: false,
      left: '!t a',
      right: 'a',
    },
    {
      condition: 'when two tagged nodes hold one value under other tags',
      isEqual: false,
      left: '!t a',
      right: '!u a',
    },
    {
      condition: 'when two tagged nodes hold one tag and other values',
      isEqual: false,
      left: '!t a',
      right: '!t b',
    },
    {
      condition: 'when two scalars differ in type',
      isEqual: false,
      left: '1',
      right: "'1'",
    },
  ])('should compare the trees $condition', ({ isEqual, left, right }) => {
    // Act
    const equal = Tree.checkIsEqual(readTree(left), readTree(right));

    // Assert
    expect(equal).toBe(isEqual);
  });
});

describe('Tree.convertToPlain and Tree.convertFromPlain', () => {
  it('should write a tree as plain data and read it back when it holds every kind of node', () => {
    // Arrange
    const tree = readTree('{__proto__: [1, true, a], t: !x v}');

    // Act
    const plain = Tree.convertToPlain(tree);

    // Assert
    expect([
      JSON.stringify(plain),
      Tree.convertFromPlain(plain),
    ]).toStrictEqual([
      '{"__proto__":[1,true,"a"],"t":"v"}',
      readTree('{__proto__: [1, true, a], t: v}'),
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly plain: unknown;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'when it is a big integer',
      plain: 2n,
      tree: 2,
    },
    {
      condition: 'when it is a date',
      plain: new Date(0),
      tree: '1970-01-01T00:00:00.000Z',
    },
    {
      condition: 'when it is absent',
      plain: undefined,
      tree: undefined,
    },
    {
      condition: 'when it is none',
      plain: JSON.parse('null'),
      tree: undefined,
    },
  ])('should read a plain scalar $condition', ({ plain, tree }) => {
    // Act
    const read = Tree.convertFromPlain(plain);

    // Assert
    expect(read).toStrictEqual(tree);
  });
});
