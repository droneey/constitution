import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';
import { KEYED_ITEM_TAG } from '@droneey/constitution-model';

import type { KeyedItem } from '../tree.value-object';
import { Tree } from '../tree.value-object';

const keyed = (field: string, keyedItem: ReadonlyMap<string, YamlValue>): YamlValue => ({
  tag: KEYED_ITEM_TAG,
  value: new Map<string, YamlValue>([
    [
      'field',
      field,
    ],
    [
      'item',
      keyedItem,
    ],
  ]),
});

const named = new Map([
  [
    'n',
    'a',
  ],
]);

describe('Tree.readKeyedItem', () => {
  it.each<{
    readonly condition: string;
    readonly node: YamlValue;
    readonly read: KeyedItem | undefined;
  }>([
    {
      condition: 'when the node is a keyed item',
      node: keyed('n', named),
      read: {
        equals: 'a',
        field: 'n',
        item: named,
      },
    },
    {
      condition: 'when the field is no text',
      node: {
        tag: KEYED_ITEM_TAG,
        value: new Map<string, YamlValue>([
          [
            'field',
            1,
          ],
          [
            'item',
            named,
          ],
        ]),
      },
      read: undefined,
    },
    {
      condition: 'when the tag holds no map',
      node: {
        tag: KEYED_ITEM_TAG,
        value: 'x',
      },
      read: undefined,
    },
    {
      condition: 'when the node is a map',
      node: named,
      read: undefined,
    },
  ])('should read the keyed item $condition', ({ node, read }) => {
    // Act
    const found = Tree.readKeyedItem(node);

    // Assert
    expect(found).toStrictEqual(read);
  });
});

describe('Tree.materialize', () => {
  it('should write every default as its value and every keyed item as its item when they nest', () => {
    // Arrange
    const tree = new Map<string, YamlValue>([
      [
        'l',
        [
          keyed('n', named),
          {
            tag: 'default',
            value: 1,
          },
        ],
      ],
      [
        'r',
        {
          tag: 'regex',
          value: 'x',
        },
      ],
    ]);

    // Act
    const materialized = Tree.materialize(tree);

    // Assert
    expect(materialized).toStrictEqual(
      new Map<string, YamlValue>([
        [
          'l',
          [
            named,
            1,
          ],
        ],
        [
          'r',
          {
            tag: 'regex',
            value: 'x',
          },
        ],
      ]),
    );
  });
});

describe('Tree.checkIsEqual', () => {
  it.each<{
    readonly condition: string;
    readonly isEqual: boolean;
    readonly left: YamlValue;
    readonly right: YamlValue;
  }>([
    {
      condition: 'when two maps hold the same keys in another order',
      isEqual: true,
      left: new Map([
        [
          'a',
          1,
        ],
        [
          'b',
          2,
        ],
      ]),
      right: new Map([
        [
          'b',
          2,
        ],
        [
          'a',
          1,
        ],
      ]),
    },
    {
      condition: 'when a map lacks a key the other holds',
      isEqual: false,
      left: new Map([
        [
          'a',
          undefined,
        ],
      ]),
      right: new Map([
        [
          'b',
          undefined,
        ],
      ]),
    },
    {
      condition: 'when two lists hold their items in another order',
      isEqual: false,
      left: [
        1,
        2,
      ],
      right: [
        2,
        1,
      ],
    },
    {
      condition: 'when a list meets a map',
      isEqual: false,
      left: [],
      right: new Map(),
    },
    {
      condition: 'when a map meets a scalar',
      isEqual: false,
      left: 'a',
      right: new Map(),
    },
    {
      condition: 'when two tagged nodes hold one tag and value',
      isEqual: true,
      left: {
        tag: 't',
        value: 1,
      },
      right: {
        tag: 't',
        value: 1,
      },
    },
    {
      condition: 'when a tagged node meets its value',
      isEqual: false,
      left: {
        tag: 't',
        value: 1,
      },
      right: 1,
    },
    {
      condition: 'when two scalars differ in type',
      isEqual: false,
      left: 1,
      right: '1',
    },
  ])('should compare the trees $condition', ({ isEqual, left, right }) => {
    // Act
    const equal = Tree.checkIsEqual(left, right);

    // Assert
    expect(equal).toBe(isEqual);
  });
});

describe('Tree.toPlain and Tree.fromPlain', () => {
  it('should write a tree as plain data and read it back when it holds every kind of node', () => {
    // Arrange
    const tree = new Map<string, YamlValue>([
      [
        '__proto__',
        [
          1,
          true,
          'a',
        ],
      ],
      [
        't',
        {
          tag: 'x',
          value: 'v',
        },
      ],
    ]);

    // Act
    const plain = Tree.toPlain(tree);

    // Assert
    expect([
      JSON.stringify(plain),
      Tree.fromPlain(plain),
    ]).toStrictEqual([
      '{"__proto__":[1,true,"a"],"t":"v"}',
      new Map<string, YamlValue>([
        [
          '__proto__',
          [
            1,
            true,
            'a',
          ],
        ],
        [
          't',
          'v',
        ],
      ]),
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
      condition: 'when it is none',
      plain: JSON.parse('null'),
      tree: undefined,
    },
  ])('should read a plain scalar $condition', ({ plain, tree }) => {
    // Act
    const read = Tree.fromPlain(plain);

    // Assert
    expect(read).toStrictEqual(tree);
  });
});
