import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import { IniText } from '../ini-text.value-object';
import { spliceAll } from './splice.fixtures';

const top = (
  key: string,
): readonly {
  readonly k: string;
}[] => [
  {
    k: '',
  },
  {
    k: key,
  },
];

const section = (
  name: string,
): readonly {
  readonly k: string;
}[] => [
  {
    k: name,
  },
];

const inSection = (
  name: string,
  key: string,
): readonly {
  readonly k: string;
}[] => [
  {
    k: name,
  },
  {
    k: key,
  },
];

describe('IniText.parse', () => {
  it.each<{
    readonly condition: string;
    readonly text: string;
    readonly tree: YamlValue;
  }>([
    {
      condition:
        'when a whole number passes the safe range, an empty header and a comment hold no key',
      text: 'big = 99999999999999999999\n[]\n; c = 1\n  = x\n',
      tree: new Map<string, YamlValue>([
        [
          '',
          new Map<string, YamlValue>([
            [
              'big',
              '99999999999999999999',
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when keys come before a section',
      text: 'a = 1\nb = true\n\n[s]\nc = x # y\n',
      tree: new Map<string, YamlValue>([
        [
          '',
          new Map<string, YamlValue>([
            [
              'a',
              1,
            ],
            [
              'b',
              true,
            ],
          ]),
        ],
        [
          's',
          new Map([
            [
              'c',
              'x # y',
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when a section is empty and a line is a comment',
      text: '; c\n[e]\r\n',
      tree: new Map([
        [
          'e',
          new Map(),
        ],
      ]),
    },
  ])('should read the tree $condition', ({ text, tree }) => {
    // Act
    const parsed = IniText.parse(text);

    // Assert
    expect(parsed).toStrictEqual({
      isParsed: true,
      tree,
    });
  });
});

describe('IniText.render', () => {
  it.each<{
    readonly condition: string;
    readonly text: string | undefined;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'when the preamble comes before sections',
      text: 'a = 1\n\n[s]\nb = false\n',
      tree: new Map<string, YamlValue>([
        [
          's',
          new Map([
            [
              'b',
              false,
            ],
          ]),
        ],
        [
          '',
          new Map([
            [
              'a',
              1,
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when it holds only a section',
      text: '[s]\nb = x\n',
      tree: new Map([
        [
          's',
          new Map([
            [
              'b',
              'x',
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when a key outside a section holds a scalar',
      text: undefined,
      tree: new Map([
        [
          'a',
          1,
        ],
      ]),
    },
    {
      condition: 'when a section holds a map',
      text: undefined,
      tree: new Map([
        [
          's',
          new Map([
            [
              'b',
              new Map(),
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when the tree is a list',
      text: undefined,
      tree: [],
    },
  ])('should write the file $condition', ({ text, tree }) => {
    // Act
    const rendered = IniText.render(tree);

    // Assert
    expect(rendered).toStrictEqual(
      text === undefined
        ? {
            isRendered: false,
          }
        : {
            isRendered: true,
            text,
          },
    );
  });
});

describe('IniText.splice', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when a key in a section changes',
      edits: [
        {
          kind: EditKind.Set,
          path: inSection('s', 'a'),
          value: 2,
        },
      ],
      spliced: '[s]\r\na  =  2   \r\n',
      text: '[s]\r\na  =  1   \r\n',
    },
    {
      condition: "when a key is added after its section's last key",
      edits: [
        {
          kind: EditKind.Set,
          path: inSection('s', 'b'),
          value: 'x',
        },
      ],
      spliced: '[s]\na = 1\nb = x\n\n[t]\n',
      text: '[s]\na = 1\n\n[t]\n',
    },
    {
      condition: 'when a key is added to a section that holds none',
      edits: [
        {
          kind: EditKind.Set,
          path: inSection('s', 'b'),
          value: true,
        },
      ],
      spliced: '[s]\nb = true\n',
      text: '[s]\n',
    },
    {
      condition: 'when a key is added before the first section',
      edits: [
        {
          kind: EditKind.Set,
          path: top('k'),
          value: 1,
        },
      ],
      spliced: 'k = 1\n[s]\n',
      text: '[s]\n',
    },
    {
      condition: 'when a new section goes before the first section',
      edits: [
        {
          kind: EditKind.Set,
          path: section('n'),
          value: new Map([
            [
              'a',
              1,
            ],
          ]),
        },
      ],
      spliced: 'x = 1\n[n]\na = 1\n\n[s]\n',
      text: 'x = 1\n[s]\n',
    },
    {
      condition: 'when a new section goes into a file with none',
      edits: [
        {
          kind: EditKind.Set,
          path: section('n'),
          value: new Map([
            [
              'a',
              1,
            ],
          ]),
        },
      ],
      spliced: 'x = 1\n[n]\na = 1\n',
      text: 'x = 1\n',
    },
    {
      condition: 'when a key is removed',
      edits: [
        {
          kind: EditKind.Remove,
          path: inSection('s', 'a'),
        },
      ],
      spliced: '[s]\nb = 2\n',
      text: '[s]\na = 1\nb = 2\n',
    },
    {
      condition: 'when the section is held twice',
      edits: [
        {
          kind: EditKind.Set,
          path: inSection('s', 'a'),
          value: 2,
        },
      ],
      spliced: undefined,
      text: '[s]\na = 1\n[s]\n',
    },
    {
      condition: 'when the key is held twice',
      edits: [
        {
          kind: EditKind.Remove,
          path: inSection('s', 'a'),
        },
      ],
      spliced: undefined,
      text: '[s]\na = 1\na = 2\n',
    },
    {
      condition: 'when the removed key is absent',
      edits: [
        {
          kind: EditKind.Remove,
          path: inSection('s', 'a'),
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when the section of a new key is absent',
      edits: [
        {
          kind: EditKind.Set,
          path: inSection('s', 'a'),
          value: 1,
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when the value is a list',
      edits: [
        {
          kind: EditKind.Set,
          path: top('a'),
          value: [],
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when a new section is already held',
      edits: [
        {
          kind: EditKind.Set,
          path: section('s'),
          value: new Map(),
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when a new section holds a map',
      edits: [
        {
          kind: EditKind.Set,
          path: section('s'),
          value: new Map([
            [
              'a',
              new Map(),
            ],
          ]),
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when a map is set inside a section',
      edits: [
        {
          kind: EditKind.Set,
          path: inSection('s', 'a'),
          value: new Map(),
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when the path runs deeper than a section',
      edits: [
        {
          kind: EditKind.Remove,
          path: [
            ...inSection('s', 'a'),
            {
              k: 'b',
            },
          ],
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when the path runs through a list item',
      edits: [
        {
          kind: EditKind.Remove,
          path: [
            {
              i: 'a',
            },
          ],
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when an item is inserted',
      edits: [
        {
          index: 0,
          kind: EditKind.InsertItem,
          leaf: [],
          list: [],
          value: 'a',
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when an edit follows a refused one',
      edits: [
        {
          index: 0,
          kind: EditKind.RemoveItem,
          leaf: [],
          list: [],
        },
        {
          kind: EditKind.Set,
          path: top('a'),
          value: 1,
        },
      ],
      spliced: undefined,
      text: '',
    },
  ])('should splice the edits $condition', ({ edits, spliced, text }) => {
    // Act
    const answer = spliceAll(IniText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
