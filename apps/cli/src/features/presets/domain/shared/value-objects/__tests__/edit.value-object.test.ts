import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { Edit, EditKind } from '../edit.value-object';

const tree = new Map<string, YamlValue>([
  [
    'a',
    1,
  ],
  [
    'l',
    [
      new Map([
        [
          'n',
          'x',
        ],
      ]),
      'p',
    ],
  ],
]);

describe('Edit.apply', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly edited: YamlValue;
  }>([
    {
      condition: 'when a new key is set',
      edit: {
        kind: EditKind.Set,
        path: [
          {
            k: 'b',
          },
        ],
        value: 2,
      },
      edited: new Map<string, YamlValue>([
        [
          'a',
          1,
        ],
        [
          'l',
          [
            new Map([
              [
                'n',
                'x',
              ],
            ]),
            'p',
          ],
        ],
        [
          'b',
          2,
        ],
      ]),
    },
    {
      condition: "when a keyed item's field is set",
      edit: {
        kind: EditKind.Set,
        path: [
          {
            k: 'l',
          },
          {
            f: 'n',
            v: 'x',
          },
          {
            k: 's',
          },
        ],
        value: true,
      },
      edited: new Map<string, YamlValue>([
        [
          'a',
          1,
        ],
        [
          'l',
          [
            new Map<string, YamlValue>([
              [
                'n',
                'x',
              ],
              [
                's',
                true,
              ],
            ]),
            'p',
          ],
        ],
      ]),
    },
    {
      condition: 'when a key is removed',
      edit: {
        kind: EditKind.Remove,
        path: [
          {
            k: 'a',
          },
        ],
      },
      edited: new Map<string, YamlValue>([
        [
          'l',
          [
            new Map([
              [
                'n',
                'x',
              ],
            ]),
            'p',
          ],
        ],
      ]),
    },
    {
      condition: 'when an item is inserted and the list is reached by its key',
      edit: {
        index: 1,
        kind: EditKind.InsertItem,
        leaf: [],
        list: [
          {
            k: 'l',
          },
        ],
        value: 'q',
      },
      edited: new Map<string, YamlValue>([
        [
          'a',
          1,
        ],
        [
          'l',
          [
            new Map([
              [
                'n',
                'x',
              ],
            ]),
            'q',
            'p',
          ],
        ],
      ]),
    },
    {
      condition: 'when an item is removed',
      edit: {
        index: 0,
        kind: EditKind.RemoveItem,
        leaf: [],
        list: [
          {
            k: 'l',
          },
        ],
      },
      edited: new Map<string, YamlValue>([
        [
          'a',
          1,
        ],
        [
          'l',
          [
            'p',
          ],
        ],
      ]),
    },
    {
      condition: 'when the list is a scalar',
      edit: {
        index: 0,
        kind: EditKind.RemoveItem,
        leaf: [],
        list: [
          {
            k: 'a',
          },
        ],
      },
      edited: tree,
    },
    {
      condition: 'when a key is set below a scalar',
      edit: {
        kind: EditKind.Set,
        path: [
          {
            k: 'a',
          },
          {
            k: 'b',
          },
        ],
        value: 1,
      },
      edited: tree,
    },
    {
      condition: 'when a keyed item is set below a scalar',
      edit: {
        kind: EditKind.Set,
        path: [
          {
            k: 'a',
          },
          {
            f: 'n',
            v: 'x',
          },
        ],
        value: 1,
      },
      edited: tree,
    },
    {
      condition: 'when a keyed item is removed by its key',
      edit: {
        kind: EditKind.Remove,
        path: [
          {
            k: 'l',
          },
          {
            f: 'n',
            v: 'x',
          },
        ],
      },
      edited: tree,
    },
    {
      condition: 'when the keyed item is absent',
      edit: {
        kind: EditKind.Remove,
        path: [
          {
            k: 'l',
          },
          {
            f: 'n',
            v: 'z',
          },
          {
            k: 's',
          },
        ],
      },
      edited: tree,
    },
    {
      condition: 'when a path runs through a plain item',
      edit: {
        kind: EditKind.Remove,
        path: [
          {
            k: 'l',
          },
          {
            i: 'p',
          },
        ],
      },
      edited: tree,
    },
    {
      condition: 'when the whole text is removed',
      edit: {
        kind: EditKind.Remove,
        path: [],
      },
      edited: '',
    },
  ])('should give the tree the edit makes $condition', ({ edit, edited }) => {
    // Act
    const applied = Edit.apply(tree, edit);

    // Assert
    expect(applied).toStrictEqual(edited);
  });

  it('should report an edit by the leaf it changes when it is an item or a key', () => {
    // Act
    const leaves = [
      Edit.readLeaf({
        index: 0,
        kind: EditKind.RemoveItem,
        leaf: [
          {
            i: 'p',
          },
        ],
        list: [],
      }),
      Edit.readLeaf({
        kind: EditKind.Remove,
        path: [
          {
            k: 'a',
          },
        ],
      }),
    ];

    // Assert
    expect(leaves).toStrictEqual([
      [
        {
          i: 'p',
        },
      ],
      [
        {
          k: 'a',
        },
      ],
    ]);
  });
});
