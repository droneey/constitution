import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { FORMAT_CASES } from '../../../application/contracts/__tests__/format-text.cases.fixtures';
import { runFormatTextSuite } from '../../../application/contracts/__tests__/format-text.suite';
import type { Edit, LeafPath } from '../../../domain/shared/value-objects';
import { EditKind } from '../../../domain/shared/value-objects';
import type { Parsed, Rendered } from '../../../domain/splice/value-objects';
import { createTomlText } from '../toml-text.adapter';

const tomlText = createTomlText();

runFormatTextSuite({
  ...FORMAT_CASES.toml,
  formatText: tomlText,
  name: 'the TOML text adapter over toml-eslint-parser and smol-toml',
});

const at = (...keys: readonly string[]): LeafPath =>
  keys.map((k) => ({
    k,
  }));

const setAt = (path: LeafPath, setting: YamlValue): Edit => ({
  kind: EditKind.Set,
  path,
  value: setting,
});

const insertAt = (list: LeafPath, index: number, inserted: YamlValue): Edit => ({
  index,
  kind: EditKind.InsertItem,
  leaf: [],
  list,
  value: inserted,
});

const removeAt = (list: LeafPath, index: number): Edit => ({
  index,
  kind: EditKind.RemoveItem,
  leaf: [],
  list,
});

import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';

describe('tomlText.parse', () => {
  it.each<{
    readonly condition: string;
    readonly parsed: Parsed;
    readonly text: string;
  }>([
    {
      condition: 'when the text is TOML',
      parsed: {
        isParsed: true,
        tree: new Map([
          [
            't',
            new Map([
              [
                'a',
                1,
              ],
            ]),
          ],
        ]),
      },
      text: '[t]\na = 1\n',
    },
    {
      condition: 'when the text is not TOML',
      parsed: {
        isParsed: false,
      },
      text: 'a = = 1',
    },
  ])('should read the tree $condition', ({ parsed, text }) => {
    // Act
    const read = tomlText.parse(text);

    // Assert
    expect(read).toStrictEqual(parsed);
  });
});

describe('tomlText.render', () => {
  it.each<{
    readonly condition: string;
    readonly rendered: Rendered;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'when the tree is a map',
      rendered: {
        isRendered: true,
        text: 'a = 1\n\n[t]\nb = [ 1 ]\n',
      },
      tree: new Map<string, YamlValue>([
        [
          'a',
          1,
        ],
        [
          't',
          new Map([
            [
              'b',
              [
                1,
              ],
            ],
          ]),
        ],
      ]),
    },
    {
      condition: 'when the tree is a list',
      rendered: {
        isRendered: false,
      },
      tree: [],
    },
    {
      condition: 'when a leaf is none',
      rendered: {
        isRendered: false,
      },
      tree: new Map([
        [
          'a',
          [
            undefined,
          ],
        ],
      ]),
    },
  ])('should write the file $condition', ({ rendered, tree }) => {
    // Act
    const written = tomlText.render(tree);

    // Assert
    expect(written).toStrictEqual(rendered);
  });
});

describe('tomlText.splice', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when a value changes, its comment kept',
      edits: [
        setAt(at('t', 'a'), 2),
      ],
      spliced: '[t]\n  a = 2 # c\n',
      text: '[t]\n  a = 1 # c\n',
    },
    {
      condition: "when a key goes after its table's last key",
      edits: [
        setAt(at('t', 'b'), 'x'),
      ],
      spliced: '[t]\r\n  a = 1\r\n  b = "x"\r\n\r\n[u]\r\n',
      text: '[t]\r\n  a = 1\r\n\r\n[u]\r\n',
    },
    {
      condition: 'when a key goes into a table that holds none',
      edits: [
        setAt(at('t', 'b'), true),
      ],
      spliced: '[t]\nb = true\n',
      text: '[t]\n',
    },
    {
      condition: 'when a key goes to the top of a file of tables',
      edits: [
        setAt(at('k'), 1),
      ],
      spliced: 'k = 1\n[t]\n',
      text: '[t]\n',
    },
    {
      condition: 'when a key goes after the top keys',
      edits: [
        setAt(at('k'), 1),
      ],
      spliced: 'j = 0\nk = 1\n',
      text: 'j = 0\n',
    },
    {
      condition: 'when a new table goes at the end, with its own tables and a quoted key',
      edits: [
        setAt(
          at('n'),
          new Map<string, YamlValue>([
            [
              'a b',
              1,
            ],
            [
              's',
              new Map([
                [
                  'c',
                  'x',
                ],
              ]),
            ],
          ]),
        ),
      ],
      spliced: 'j = 0\n\n[n]\n"a b" = 1\n\n[n.s]\nc = "x"\n',
      text: 'j = 0',
    },
    {
      condition: 'when a key is removed with its comment',
      edits: [
        {
          kind: EditKind.Remove,
          path: at('t', 'a'),
        },
      ],
      spliced: '[t]\nb = 2\n',
      text: '[t]\na = 1 # c\nb = 2\n',
    },
    {
      condition: 'when an item goes before the item at its index',
      edits: [
        insertAt(at('l'), 0, 'z'),
      ],
      spliced: 'l = ["z", "a"]\n',
      text: 'l = ["a"]\n',
    },
    {
      condition: 'when an item goes after the last item',
      edits: [
        insertAt(at('l'), 1, 'z'),
      ],
      spliced: 'l = ["a", "z"]\n',
      text: 'l = ["a"]\n',
    },
    {
      condition: 'when an item goes into an empty list',
      edits: [
        insertAt(at('l'), 0, 1),
      ],
      spliced: 'l = [1]\n',
      text: 'l = []\n',
    },
    {
      condition: 'when an item before another is removed',
      edits: [
        removeAt(at('l'), 0),
      ],
      spliced: 'l = [2]\n',
      text: 'l = [1, 2]\n',
    },
    {
      condition: 'when the last item is removed',
      edits: [
        removeAt(at('l'), 1),
      ],
      spliced: 'l = [1]\n',
      text: 'l = [1, 2]\n',
    },
    {
      condition: 'when the only item is removed',
      edits: [
        removeAt(at('l'), 0),
      ],
      spliced: 'l = []\n',
      text: 'l = [1]\n',
    },
    {
      condition: 'when the removed item is absent',
      edits: [
        removeAt(at('l'), 3),
      ],
      spliced: undefined,
      text: 'l = [1]\n',
    },
    {
      condition: 'when the list is absent',
      edits: [
        insertAt(at('l'), 0, 1),
      ],
      spliced: undefined,
      text: 'l = 1\n',
    },
    {
      condition: 'when the item cannot be written',
      edits: [
        insertAt(at('l'), 0, undefined),
      ],
      spliced: undefined,
      text: 'l = []\n',
    },
    {
      condition: 'when the list runs through a list item',
      edits: [
        removeAt(
          [
            {
              i: 'a',
            },
          ],
          0,
        ),
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: "when a new key's value cannot be written",
      edits: [
        setAt(at('t', 'b'), undefined),
      ],
      spliced: undefined,
      text: '[t]\n',
    },
    {
      condition: 'when the value is an inline table',
      edits: [
        setAt(at('t'), 1),
      ],
      spliced: undefined,
      text: 't = {a = 1}\n',
    },
    {
      condition: 'when a key inside an inline table changes',
      edits: [
        setAt(at('t', 'a'), 2),
      ],
      spliced: undefined,
      text: 't = {a = 1}\n',
    },
    {
      condition: 'when a held key would take a table',
      edits: [
        setAt(at('a'), new Map()),
      ],
      spliced: undefined,
      text: 'a = 1\n',
    },
    {
      condition: 'when the whole file is set',
      edits: [
        setAt([], new Map()),
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when the path runs through a keyed item',
      edits: [
        setAt(
          [
            {
              f: 'n',
              v: 'x',
            },
          ],
          1,
        ),
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when the removed key is absent',
      edits: [
        {
          kind: EditKind.Remove,
          path: at('a'),
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when the removed path runs through a list item',
      edits: [
        {
          kind: EditKind.Remove,
          path: [
            {
              i: 1,
            },
          ],
        },
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when the text is no TOML',
      edits: [
        setAt(at('a'), 1),
      ],
      spliced: undefined,
      text: 'a = = 1',
    },
    {
      condition: 'when an edit follows a refused one',
      edits: [
        setAt([], 1),
        setAt(at('a'), 1),
      ],
      spliced: undefined,
      text: '',
    },
  ])('should splice the edits $condition', ({ edits, spliced, text }) => {
    // Act
    const answer = spliceAll(tomlText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
