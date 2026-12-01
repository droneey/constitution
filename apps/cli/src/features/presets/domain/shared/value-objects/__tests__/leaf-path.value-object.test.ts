import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { FindStatus } from '..';
import { LeafPath } from '../leaf-path.value-object';

const tree = new Map<string, YamlValue>([
  [
    'l',
    [
      new Map<string, YamlValue>([
        [
          'n',
          'a',
        ],
        [
          's',
          1,
        ],
      ]),
      'x',
    ],
  ],
]);

describe('LeafPath.find', () => {
  it.each<{
    readonly condition: string;
    readonly found: ReturnType<typeof LeafPath.find>;
    readonly path: LeafPath;
  }>([
    {
      condition: "when a keyed item's field is asked for",
      found: {
        status: FindStatus.Found,
        value: 1,
      },
      path: [
        {
          k: 'l',
        },
        {
          f: 'n',
          v: 'a',
        },
        {
          k: 's',
        },
      ],
    },
    {
      condition: 'when a plain item is asked for',
      found: {
        status: FindStatus.Found,
        value: 'x',
      },
      path: [
        {
          k: 'l',
        },
        {
          i: 'x',
        },
      ],
    },
    {
      condition: 'when a key is absent',
      found: {
        status: FindStatus.Missing,
      },
      path: [
        {
          k: 'z',
        },
      ],
    },
    {
      condition: 'when the item is absent',
      found: {
        status: FindStatus.Missing,
      },
      path: [
        {
          k: 'l',
        },
        {
          i: 'y',
        },
      ],
    },
    {
      condition: 'when an item is asked of a map',
      found: {
        status: FindStatus.Missing,
      },
      path: [
        {
          i: 'x',
        },
      ],
    },
    {
      condition: 'when a step follows an absent node',
      found: {
        status: FindStatus.Missing,
      },
      path: [
        {
          k: 'z',
        },
        {
          k: 'y',
        },
      ],
    },
  ])('should find the node $condition', ({ found, path }) => {
    // Act
    const node = LeafPath.find(tree, path);

    // Assert
    expect(node).toStrictEqual(found);
  });
});

describe('LeafPath.read and LeafPath.write', () => {
  it.each<{
    readonly condition: string;
    readonly plain: unknown;
    readonly read: LeafPath | undefined;
  }>([
    {
      condition: 'when every segment is a key, a keyed item or an item',
      plain: [
        {
          k: 'a',
        },
        {
          f: 'n',
          v: 'x',
        },
        {
          i: {
            a: 1,
          },
        },
      ],
      read: [
        {
          k: 'a',
        },
        {
          f: 'n',
          v: 'x',
        },
        {
          i: new Map([
            [
              'a',
              1,
            ],
          ]),
        },
      ],
    },
    {
      condition: 'when a segment is no object',
      plain: [
        1,
      ],
      read: undefined,
    },
    {
      condition: 'when a segment names nothing',
      plain: [
        {},
      ],
      read: undefined,
    },
    {
      condition: 'when a segment is none',
      plain: JSON.parse('[null]'),
      read: undefined,
    },
    {
      condition: 'when a segment holds a value with no field',
      plain: [
        {
          v: 'x',
        },
      ],
      read: undefined,
    },
    {
      condition: 'when a segment holds a field with no value',
      plain: [
        {
          f: 'n',
        },
      ],
      read: undefined,
    },
    {
      condition: 'when one segment of several is no object',
      plain: [
        {
          k: 'a',
        },
        1,
      ],
      read: undefined,
    },
    {
      condition: 'when the path is no list',
      plain: 'a',
      read: undefined,
    },
  ])('should read a written path $condition', ({ plain, read }) => {
    // Act
    const path = LeafPath.read(plain);

    // Assert
    expect(path).toStrictEqual(read);
  });

  it('should read back the path it writes when its key is read', () => {
    // Arrange
    const path: LeafPath = [
      {
        k: 'a',
      },
      {
        f: 'n',
        v: 'x',
      },
      {
        i: 1,
      },
    ];

    // Act
    const key = LeafPath.writeKey(path);

    // Assert
    expect([
      key,
      LeafPath.readKey(key),
      LeafPath.readKey('"a"'),
    ]).toStrictEqual([
      '[{"k":"a"},{"f":"n","v":"x"},{"i":1}]',
      path,
      [],
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly path: LeafPath;
    readonly isStart: boolean;
  }>([
    {
      condition: 'when the start is a prefix',
      path: [
        {
          k: 'a',
        },
        {
          k: 'b',
        },
      ],
      isStart: true,
    },
    {
      condition: 'when the start is longer',
      path: [],
      isStart: false,
    },
    {
      condition: 'when a segment differs',
      path: [
        {
          k: 'b',
        },
      ],
      isStart: false,
    },
  ])('should tell whether a path starts with another $condition', ({ path, isStart }) => {
    // Act
    const starts = LeafPath.checkStartsWith({
      path,
      start: [
        {
          k: 'a',
        },
      ],
    });

    // Assert
    expect(starts).toBe(isStart);
  });
});
