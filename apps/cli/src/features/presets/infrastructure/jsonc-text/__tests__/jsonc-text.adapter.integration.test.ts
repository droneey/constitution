import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { FORMAT_CASES } from '../../../application/contracts/__tests__/format-text.cases.fixtures';
import { runFormatTextSuite } from '../../../application/contracts/__tests__/format-text.suite';
import type { Edit, LeafPath } from '../../../domain/shared/value-objects';
import { EditKind } from '../../../domain/shared/value-objects';
import type { Parsed } from '../../../domain/splice/value-objects';
import { createJsoncText } from '../jsonc-text.adapter';

const jsonText = createJsoncText();

runFormatTextSuite({
  ...FORMAT_CASES.json,
  formatText: jsonText,
  name: 'the JSON text adapter over jsonc-parser',
});

const at = (...keys: readonly string[]): LeafPath =>
  keys.map((k) => ({
    k,
  }));

import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';

describe('jsonText.parse', () => {
  it.each<{
    readonly condition: string;
    readonly parsed: Parsed;
    readonly text: string;
  }>([
    {
      condition: 'when the text is JSON with comments and a trailing comma',
      parsed: {
        isParsed: true,
        tree: new Map<string, YamlValue>([
          [
            'a',
            [
              1,
              undefined,
            ],
          ],
          [
            'b',
            new Map([
              [
                'c',
                true,
              ],
            ]),
          ],
        ]),
      },
      text: '{\n  // c\n  "a": [1, null],\n  "b": {"c": true},\n}\n',
    },
    {
      condition: 'when the text is empty, as an empty map',
      parsed: {
        isParsed: true,
        tree: new Map(),
      },
      text: ' \n',
    },
    {
      condition: 'when the text holds a comment alone',
      parsed: {
        isParsed: false,
      },
      text: '// x\n',
    },
    {
      condition: 'when the text breaks off',
      parsed: {
        isParsed: false,
      },
      text: '{"a": ',
    },
  ])('should read the tree $condition', ({ parsed, text }) => {
    // Act
    const read = jsonText.parse(text);

    // Assert
    expect(read).toStrictEqual(parsed);
  });
});

describe('jsonText.render', () => {
  it.each<{
    readonly condition: string;
    readonly text: string;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'when the tree nests maps and lists',
      text: '{\n  "2": [\n    1,\n    null\n  ],\n  "1": {},\n  "e": []\n}\n',
      tree: new Map<string, YamlValue>([
        [
          '2',
          [
            1,
            undefined,
          ],
        ],
        [
          '1',
          new Map(),
        ],
        [
          'e',
          [],
        ],
      ]),
    },
    {
      condition: 'when a leaf is tagged',
      text: '"x"\n',
      tree: {
        tag: 'regex',
        value: 'x',
      },
    },
    {
      condition: 'when a tagged leaf holds a map',
      text: '{\n  "a": 1\n}\n',
      tree: {
        tag: 'json',
        value: new Map([
          [
            'a',
            1,
          ],
        ]),
      },
    },
  ])('should write what JSON.stringify writes $condition', ({ text, tree }) => {
    // Act
    const rendered = jsonText.render(tree);

    // Assert
    expect(rendered).toStrictEqual({
      isRendered: true,
      text,
    });
  });
});

describe('jsonText.splice', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: "when a keyed item's field changes",
      edits: [
        {
          kind: EditKind.Set,
          path: [
            {
              k: 'l',
            },
            {
              f: 'n',
              v: 'b',
            },
            {
              k: 's',
            },
          ],
          value: 2,
        },
      ],
      spliced: '{"l": [{"n": "a"}, {"n": "b", "s": 2}]}',
      text: '{"l": [{"n": "a"}, {"n": "b", "s": 1}]}',
    },
    {
      condition: "when a key is added with the file's tab indent",
      edits: [
        {
          kind: EditKind.Set,
          path: at('b'),
          value: 1,
        },
      ],
      spliced: '{\r\n\t"a": 0,\r\n\t"b": 1\r\n}',
      text: '{\r\n\t"a": 0\r\n}',
    },
    {
      condition: 'when a plain item is removed by its index',
      edits: [
        {
          index: 0,
          kind: EditKind.RemoveItem,
          leaf: [],
          list: at('l'),
        },
      ],
      spliced: '{"l": [2]}',
      text: '{"l": [1, 2]}',
    },
    {
      condition: 'when a plain item is removed by its value',
      edits: [
        {
          kind: EditKind.Remove,
          path: [
            {
              k: 'l',
            },
            {
              i: 1,
            },
          ],
        },
      ],
      spliced: '{"l": []}',
      text: '{"l": [1]}',
    },
    {
      condition: 'when the keyed item is absent',
      edits: [
        {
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
      ],
      spliced: undefined,
      text: '{"l": [{"n": "a"}]}',
    },
    {
      condition: 'when a step into a list finds a scalar',
      edits: [
        {
          index: 0,
          kind: EditKind.InsertItem,
          leaf: [],
          list: [
            {
              k: 'a',
            },
            {
              i: 1,
            },
          ],
          value: 1,
        },
      ],
      spliced: undefined,
      text: '{"a": 1}',
    },
    {
      condition: 'when the parent of a new key is absent',
      edits: [
        {
          kind: EditKind.Set,
          path: at('x', 'y'),
          value: 1,
        },
      ],
      spliced: undefined,
      text: '{}',
    },
    {
      condition: "when the new key's parent is reached through an absent item",
      edits: [
        {
          kind: EditKind.Set,
          path: [
            {
              i: 9,
            },
          ],
          value: 1,
        },
      ],
      spliced: undefined,
      text: '[]',
    },
    {
      condition: 'when the whole file is set',
      edits: [
        {
          kind: EditKind.Set,
          path: [],
          value: 1,
        },
      ],
      spliced: undefined,
      text: '{}',
    },
    {
      condition: 'when the text is no JSON',
      edits: [
        {
          kind: EditKind.Set,
          path: at('a'),
          value: 1,
        },
      ],
      spliced: undefined,
      text: '{',
    },
    {
      condition: 'when a key goes under a value that is no object',
      edits: [
        {
          kind: EditKind.Set,
          path: at('a', 'b'),
          value: 1,
        },
      ],
      spliced: undefined,
      text: '{"a": 1}\n',
    },
    {
      condition: 'when an edit follows a refused one',
      edits: [
        {
          kind: EditKind.Set,
          path: [],
          value: 1,
        },
        {
          kind: EditKind.Set,
          path: at('a'),
          value: 1,
        },
      ],
      spliced: undefined,
      text: '{}',
    },
  ])('should splice the edits $condition', ({ edits, spliced, text }) => {
    // Act
    const answer = spliceAll(jsonText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
