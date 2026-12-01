import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import { ParseStatus, RenderStatus, SpliceStatus } from '..';
import type { Rendered } from '../file-text.value-object';
import { IniText } from '../ini-text.value-object';
import { spliceAll } from './splice.fixtures';

const buildTop = (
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

const buildSection = (
  name: string,
): readonly {
  readonly k: string;
}[] => [
  {
    k: name,
  },
];

const buildInSection = (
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
      condition: 'when a value only looks like a number or is false',
      text: 'n = -1\nh = 0x1\nm = 12\nf = false\nk = a]\n#x = 1\nabc\n',
      tree: new Map<string, YamlValue>([
        [
          '',
          new Map<string, YamlValue>([
            [
              'n',
              '-1',
            ],
            [
              'h',
              '0x1',
            ],
            [
              'm',
              12,
            ],
            [
              'f',
              false,
            ],
            [
              'k',
              'a]',
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when a header is indented, holds an equals sign, or is empty after a section',
      text: ' [s] \nk = 1\n[a=b]\n[t]\n[ab\n[]\nj = 2\n',
      tree: new Map<string, YamlValue>([
        [
          's',
          new Map([
            [
              'k',
              1,
            ],
          ]),
        ],
        [
          'a=b',
          new Map(),
        ],
        [
          't',
          new Map([
            [
              'j',
              2,
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when a buildSection is empty and a line is a comment',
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
      status: ParseStatus.Parsed,
      tree,
    });
  });
});

describe('IniText.render', () => {
  it.each<{
    readonly condition: string;
    readonly rendered: Rendered;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'when the preamble comes before sections',
      rendered: {
        status: RenderStatus.Rendered,
        text: 'a = 1\n\n[s]\nb = false\nc = x\n',
      },
      tree: new Map<string, YamlValue>([
        [
          's',
          new Map<string, YamlValue>([
            [
              'b',
              false,
            ],
            [
              'c',
              'x',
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
      rendered: {
        status: RenderStatus.Rendered,
        text: '[s]\nb = x\n',
      },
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
      condition: 'when a key outside a buildSection holds a scalar',
      rendered: {
        status: RenderStatus.Unrendered,
      },
      tree: new Map<string, YamlValue>([
        [
          's',
          new Map([
            [
              'b',
              'x',
            ],
          ]),
        ],
        [
          'a',
          1,
        ],
      ]),
    },
    {
      condition: 'when a buildSection holds a map',
      rendered: {
        status: RenderStatus.Unrendered,
      },
      tree: new Map([
        [
          's',
          new Map<string, YamlValue>([
            [
              'a',
              1,
            ],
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
      rendered: {
        status: RenderStatus.Unrendered,
      },
      tree: [],
    },
    {
      condition: 'when the preamble comes between sections',
      rendered: {
        status: RenderStatus.Rendered,
        text: 'a = 1\n\n[s]\nb = 2\n\n[t]\nc = 3\n',
      },
      tree: new Map<string, YamlValue>([
        [
          's',
          new Map([
            [
              'b',
              2,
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
        [
          't',
          new Map([
            [
              'c',
              3,
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when the preamble comes first',
      rendered: {
        status: RenderStatus.Rendered,
        text: 'a = 1\n\n[s]\nb = 2\n',
      },
      tree: new Map<string, YamlValue>([
        [
          '',
          new Map([
            [
              'a',
              1,
            ],
          ]),
        ],
        [
          's',
          new Map([
            [
              'b',
              2,
            ],
          ]),
        ],
      ]),
    },
  ])('should write the file $condition', ({ rendered, tree }) => {
    // Act
    const written = IniText.render(tree);

    // Assert
    expect(written).toStrictEqual(rendered);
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
      condition: 'when a key in a buildSection changes',
      edits: [
        {
          kind: EditKind.Set,
          path: buildInSection('s', 'a'),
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
          path: buildInSection('s', 'b'),
          value: 'x',
        },
      ],
      spliced: '[s]\na = 1\nb = x\n\n[t]\n',
      text: '[s]\na = 1\n\n[t]\n',
    },
    {
      condition: 'when a key is added to a buildSection that holds none',
      edits: [
        {
          kind: EditKind.Set,
          path: buildInSection('s', 'b'),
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
          path: buildTop('k'),
          value: 1,
        },
      ],
      spliced: 'k = 1\n[s]\n',
      text: '[s]\n',
    },
    {
      condition: 'when a new buildSection goes before the first section',
      edits: [
        {
          kind: EditKind.Set,
          path: buildSection('n'),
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
      condition: 'when a new buildSection goes into a file with none',
      edits: [
        {
          kind: EditKind.Set,
          path: buildSection('n'),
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
          path: buildInSection('s', 'a'),
        },
      ],
      spliced: '[s]\nb = 2\n',
      text: '[s]\na = 1\nb = 2\n',
    },
    {
      condition: 'when a key with an empty value changes',
      edits: [
        {
          kind: EditKind.Set,
          path: buildInSection('s', 'a'),
          value: 2,
        },
      ],
      spliced: '[s]\na =2\n',
      text: '[s]\na =\n',
    },
    {
      condition: 'when another section holds the key',
      edits: [
        {
          kind: EditKind.Set,
          path: buildInSection('s', 'a'),
          value: 2,
        },
      ],
      spliced: '[s]\na = 2\n[t]\na = 1\n',
      text: '[s]\n[t]\na = 1\n',
    },
    {
      condition: 'when a preamble goes into a file of comments',
      edits: [
        {
          kind: EditKind.Set,
          path: buildSection(''),
          value: new Map([
            [
              'a',
              1,
            ],
          ]),
        },
      ],
      spliced: 'a = 1\n\n; c\n',
      text: '; c\n',
    },
    {
      condition: 'when a preamble goes before a comment and a section',
      edits: [
        {
          kind: EditKind.Set,
          path: buildSection(''),
          value: new Map([
            [
              'a',
              1,
            ],
          ]),
        },
      ],
      spliced: 'a = 1\n\n; c\n[s]\n',
      text: '; c\n[s]\n',
    },
    {
      condition: 'when a new preamble meets keys before the first section',
      edits: [
        {
          kind: EditKind.Set,
          path: buildSection(''),
          value: new Map([
            [
              'a',
              1,
            ],
          ]),
        },
      ],
      spliced: undefined,
      text: 'x = 1\n; c\n',
    },
    {
      condition: 'when a key held twice is set',
      edits: [
        {
          kind: EditKind.Set,
          path: buildInSection('s', 'a'),
          value: 3,
        },
      ],
      spliced: undefined,
      text: '[s]\na = 1\na = 2\n',
    },
    {
      condition: 'when a key of a buildSection held twice is removed',
      edits: [
        {
          kind: EditKind.Remove,
          path: buildInSection('s', 'a'),
        },
      ],
      spliced: undefined,
      text: '[s]\na = 1\n[s]\n',
    },
    {
      condition: 'when a scalar is set at a list item of a section',
      edits: [
        {
          kind: EditKind.Set,
          path: [
            ...buildSection('s'),
            {
              i: 0,
            },
          ],
          value: 1,
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when a map is set at a list item of a section',
      edits: [
        {
          kind: EditKind.Set,
          path: [
            ...buildSection('s'),
            {
              i: 0,
            },
          ],
          value: new Map([
            [
              'a',
              1,
            ],
          ]),
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when a scalar is set deeper than a key',
      edits: [
        {
          kind: EditKind.Set,
          path: [
            ...buildInSection('s', 'a'),
            {
              k: 'b',
            },
          ],
          value: 1,
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when a scalar is set at a list item of a key',
      edits: [
        {
          kind: EditKind.Set,
          path: [
            ...buildInSection('s', 'a'),
            {
              i: 0,
            },
          ],
          value: 1,
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when a map is set at the empty path',
      edits: [
        {
          kind: EditKind.Set,
          path: [],
          value: new Map([
            [
              'a',
              1,
            ],
          ]),
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when the buildSection is held twice',
      edits: [
        {
          kind: EditKind.Set,
          path: buildInSection('s', 'a'),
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
          path: buildInSection('s', 'a'),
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
          path: buildInSection('s', 'a'),
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when the buildSection of a new key is absent',
      edits: [
        {
          kind: EditKind.Set,
          path: buildInSection('s', 'a'),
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
          path: buildTop('a'),
          value: [],
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when a new buildSection is already held',
      edits: [
        {
          kind: EditKind.Set,
          path: buildSection('s'),
          value: new Map(),
        },
      ],
      spliced: undefined,
      text: '[s]\n',
    },
    {
      condition: 'when a new buildSection holds a map',
      edits: [
        {
          kind: EditKind.Set,
          path: buildSection('s'),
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
          path: buildInSection('s', 'a'),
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
            ...buildInSection('s', 'a'),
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
          path: buildTop('a'),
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

describe('IniText.spliceEdit', () => {
  it('should refuse the edit when an item is inserted', () => {
    // Act
    const spliced = IniText.spliceEdit({
      edit: {
        index: 0,
        kind: EditKind.InsertItem,
        leaf: [],
        list: [],
        value: 'a',
      },
      text: '',
    });

    // Assert
    expect(spliced).toStrictEqual({
      status: SpliceStatus.Refused,
    });
  });
});
