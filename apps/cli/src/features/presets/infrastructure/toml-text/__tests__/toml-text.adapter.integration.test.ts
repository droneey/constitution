import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { FORMAT_CASES } from '../../../application/contracts/__tests__/format-text.cases.fixtures';
import { runFormatTextSuite } from '../../../application/contracts/__tests__/format-text.suite';
import type { Edit, LeafPath } from '../../../domain/shared/value-objects';
import { EditKind } from '../../../domain/shared/value-objects';
import type { EditSpliced, Parsed, Rendered } from '../../../domain/splice/value-objects';
import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';
import { createTomlText } from '../toml-text.adapter';

const tomlText = createTomlText();

runFormatTextSuite({
  ...FORMAT_CASES.toml,
  formatText: tomlText,
  name: 'the TOML text adapter over toml-eslint-parser and smol-toml',
});

const readAt = (...keys: readonly string[]): LeafPath =>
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

import { ParseStatus, RenderStatus, SpliceStatus } from '../../../domain/splice/value-objects';

describe('tomlText.parse', () => {
  it.each<{
    readonly condition: string;
    readonly parsed: Parsed;
    readonly text: string;
  }>([
    {
      condition: 'when the text is TOML',
      parsed: {
        status: ParseStatus.Parsed,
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
        status: ParseStatus.Unparsed,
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
        status: RenderStatus.Rendered,
        text: 'a = 1\n\n[t]\nb = [\n  1,\n]\n',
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
      condition: 'when a list holds lists',
      rendered: {
        status: RenderStatus.Rendered,
        text: 'a = [\n  [\n    1,\n    2,\n  ],\n  [],\n]\n',
      },
      tree: new Map<string, YamlValue>([
        [
          'a',
          [
            [
              1,
              2,
            ],
            [],
          ],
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
      condition: 'when a leaf is none',
      rendered: {
        status: RenderStatus.Unrendered,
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
        setAt(readAt('t', 'a'), 2),
      ],
      spliced: '[t]\n  a = 2 # c\n',
      text: '[t]\n  a = 1 # c\n',
    },
    {
      condition: "when a key goes after its table's last key",
      edits: [
        setAt(readAt('t', 'b'), 'x'),
      ],
      spliced: '[t]\r\n  a = 1\r\n  b = "x"\r\n\r\n[u]\r\n',
      text: '[t]\r\n  a = 1\r\n\r\n[u]\r\n',
    },
    {
      condition: 'when a key goes into a table that holds none',
      edits: [
        setAt(readAt('t', 'b'), true),
      ],
      spliced: '[t]\nb = true\n',
      text: '[t]\n',
    },
    {
      condition: 'when a key goes to the top of a file of tables',
      edits: [
        setAt(readAt('k'), 1),
      ],
      spliced: 'k = 1\n[t]\n',
      text: '[t]\n',
    },
    {
      condition: 'when a key goes after the top keys',
      edits: [
        setAt(readAt('k'), 1),
      ],
      spliced: 'j = 0\nk = 1\n',
      text: 'j = 0\n',
    },
    {
      condition: 'when a new table goes readAt the end, with its own tables and a quoted key',
      edits: [
        setAt(
          readAt('n'),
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
          path: readAt('t', 'a'),
        },
      ],
      spliced: '[t]\nb = 2\n',
      text: '[t]\na = 1 # c\nb = 2\n',
    },
    {
      condition: 'when an item goes before the item readAt its index',
      edits: [
        insertAt(readAt('l'), 0, 'z'),
      ],
      spliced: 'l = [\n  "z",\n  "a",\n]\n',
      text: 'l = ["a"]\n',
    },
    {
      condition: 'when an item goes after the last item',
      edits: [
        insertAt(readAt('l'), 1, 'z'),
      ],
      spliced: 'l = [\n  "a",\n  "z",\n]\n',
      text: 'l = ["a"]\n',
    },
    {
      condition: 'when an item goes into an empty list',
      edits: [
        insertAt(readAt('l'), 0, 1),
      ],
      spliced: 'l = [\n  1,\n]\n',
      text: 'l = []\n',
    },
    {
      condition: 'when an item goes after the last item of a list of one item a line',
      edits: [
        insertAt(readAt('l'), 1, 'z'),
      ],
      spliced: 'l = [\n  "a",\n  "z",\n]\n',
      text: 'l = [\n  "a",\n]\n',
    },
    {
      condition: 'when an indented value of a CRLF file becomes a list',
      edits: [
        setAt(readAt('t', 'l'), [
          'a',
        ]),
      ],
      spliced: '[t]\r\n  l = [\r\n    "a",\r\n  ]\r\n',
      text: '[t]\r\n  l = 1\r\n',
    },
    {
      condition: 'when a new key holds a list',
      edits: [
        setAt(
          readAt('b'),
          [
            1,
          ],
        ),
      ],
      spliced: 'a = 1\nb = [\n  1,\n]\n',
      text: 'a = 1\n',
    },
    {
      condition: 'when an item before another is removed',
      edits: [
        removeAt(readAt('l'), 0),
      ],
      spliced: 'l = [\n  2,\n]\n',
      text: 'l = [1, 2]\n',
    },
    {
      condition: 'when the last item is removed',
      edits: [
        removeAt(readAt('l'), 1),
      ],
      spliced: 'l = [\n  1,\n]\n',
      text: 'l = [1, 2]\n',
    },
    {
      condition: 'when the only item is removed',
      edits: [
        removeAt(readAt('l'), 0),
      ],
      spliced: 'l = []\n',
      text: 'l = [1]\n',
    },
    {
      condition: 'when the removed item lies one past the last',
      edits: [
        removeAt(readAt('l'), 1),
      ],
      spliced: undefined,
      text: 'l = [1]\n',
    },
    {
      condition: 'when the list is absent',
      edits: [
        insertAt(readAt('l'), 0, 1),
      ],
      spliced: undefined,
      text: 'l = 1\n',
    },
    {
      condition: 'when the item cannot be written',
      edits: [
        insertAt(readAt('l'), 0, undefined),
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
        setAt(readAt('t', 'b'), undefined),
      ],
      spliced: undefined,
      text: '[t]\n',
    },
    {
      condition: 'when the value is an inline table',
      edits: [
        setAt(readAt('t'), 1),
      ],
      spliced: undefined,
      text: 't = {a = 1}\n',
    },
    {
      condition: 'when a key inside an inline table changes',
      edits: [
        setAt(readAt('t', 'a'), 2),
      ],
      spliced: undefined,
      text: 't = {a = 1}\n',
    },
    {
      condition: 'when a held key would take a table',
      edits: [
        setAt(readAt('a'), new Map()),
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
          path: readAt('a'),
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
      condition: 'when a quoted key changes',
      edits: [
        setAt(readAt('a b'), 2),
      ],
      spliced: '"a b" = 2\n',
      text: '"a b" = 1\n',
    },
    {
      condition: 'when a new key needs quotes',
      edits: [
        setAt(readAt('t', 'a b'), 1),
      ],
      spliced: '[t]\n"a b" = 1\n',
      text: '[t]\n',
    },
    {
      condition: 'when a new key of several letters is bare',
      edits: [
        setAt(readAt('t', 'ab'), 1),
      ],
      spliced: '[t]\nab = 1\n',
      text: '[t]\n',
    },
    {
      condition: 'when a key goes into an empty file',
      edits: [
        setAt(readAt('k'), 1),
      ],
      spliced: 'k = 1\n',
      text: '',
    },
    {
      condition: 'when a key goes before another table of a file without a last end of line',
      edits: [
        setAt(readAt('t', 'c'), 3),
      ],
      spliced: '[t]\na = 1\nc = 3\n[u]\nb = 2',
      text: '[t]\na = 1\n[u]\nb = 2',
    },
    {
      condition: "when a key's table is named only by an item of an array of tables",
      edits: [
        setAt(readAt('t', '0', 'b'), 2),
      ],
      spliced: '[[t]]\na = 1\n\n[t.0]\nb = 2\n',
      text: '[[t]]\na = 1\n',
    },
    {
      condition: 'when the removed path runs through a list item past a key',
      edits: [
        {
          kind: EditKind.Remove,
          path: [
            {
              k: 'a',
            },
            {
              i: 0,
            },
          ],
        },
      ],
      spliced: undefined,
      text: 'a = 1\n',
    },
    {
      condition: 'when the list runs through a list item of a file holding keys',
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
      text: 'a = [1]\n',
    },
    {
      condition: "when the list's key is absent",
      edits: [
        insertAt(readAt('l'), 0, 1),
      ],
      spliced: undefined,
      text: '',
    },
    {
      condition: 'when a list goes after the last item of a list of one item a line',
      edits: [
        insertAt(
          readAt('l'),
          1,
          [
            1,
          ],
        ),
      ],
      spliced: 'l = [\n  "a",\n  [\n    1,\n  ],\n]\n',
      text: 'l = [\n  "a",\n]\n',
    },
    {
      condition: 'when the last item is removed and another list follows',
      edits: [
        removeAt(readAt('l'), 1),
      ],
      spliced: 'l = [\n  1,\n]\nm = [3, 4]\n',
      text: 'l = [1, 2]\nm = [3, 4]\n',
    },
    {
      condition: 'when an item goes and the comment after the opening bracket stays as it is',
      edits: [
        insertAt(readAt('l'), 1, 'z'),
      ],
      spliced: 'l = [\t  # c  \r\n  "a",\r\n  "z",\r\n]\r\n',
      text: 'l = [\t  # c  \r\n  "a",\r\n]\r\n',
    },
    {
      condition: 'when the only item goes and the comment after the opening bracket stays',
      edits: [
        removeAt(readAt('l'), 0),
      ],
      spliced: 'l = [ # c\n]\n',
      text: 'l = [ # c\n  "a",\n]\n',
    },
    {
      condition: 'when an item goes and the comments around the list stay',
      edits: [
        insertAt(readAt('l'), 1, 'b'),
      ],
      spliced: '# above\nl = [\n  "a",\n  "b",\n] # after\n',
      text: '# above\nl = ["a"] # after\n',
    },
    {
      condition:
        'when an item goes into an indented list of a CRLF file that holds a list and a table',
      edits: [
        insertAt(readAt('t', 'l'), 2, 'z'),
      ],
      spliced: '[t]\r\n  l = [\r\n    [1, 2],\r\n    { a = 1 },\r\n    "z",\r\n  ]\r\n',
      text: '[t]\r\n  l = [[1, 2], { a = 1 }]\r\n',
    },
    {
      condition: 'when an item is removed and the comments among the items go',
      edits: [
        removeAt(readAt('x'), 0),
      ],
      spliced: 'x = [\n  "b",\n]\n',
      text: 'x = [\n  "a",  # c\n  "b",\n]\n',
    },
    {
      condition: 'when the text is no TOML',
      edits: [
        setAt(readAt('a'), 1),
      ],
      spliced: undefined,
      text: 'a = = 1',
    },
    {
      condition: 'when an edit follows a refused one',
      edits: [
        setAt([], 1),
        setAt(readAt('a'), 1),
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

// Why: a text nested past the stack, and a tree nested past what smol-toml writes,
// are no TOML a book gives: the model reads no setting deeper than a hundred levels.
const DEEP_LEVELS = 100_000;

const WRITTEN_LEVELS = 1001;

const nestList = (levels: number): YamlValue =>
  Array.from({
    length: levels,
  }).reduce<YamlValue>(
    (inner) => [
      inner,
    ],
    1,
  );

describe('tomlText, failing past what it refuses', () => {
  it('should fail rather than call a text unreadable when the parser fails past its own refusal', () => {
    // Act
    const parsed = (): unknown =>
      tomlText.parse(`a = ${'['.repeat(DEEP_LEVELS)}${']'.repeat(DEEP_LEVELS)}`);

    // Assert
    expect(parsed).toThrow(RangeError);
  });

  it('should fail rather than call a tree unrenderable when the writer fails past its own refusal', () => {
    // Act
    const rendered = (): unknown =>
      tomlText.render(
        new Map([
          [
            'a',
            nestList(WRITTEN_LEVELS),
          ],
        ]),
      );

    // Assert
    expect(rendered).toThrow(Error);
  });
});

const removeItemAt = (list: LeafPath, index: number): Edit => ({
  index,
  kind: EditKind.RemoveItem,
  leaf: [],
  list,
});

const insertItemAt = (list: LeafPath, index: number, inserted: YamlValue): Edit => ({
  index,
  kind: EditKind.InsertItem,
  leaf: [],
  list,
  value: inserted,
});

describe("the TOML editor on the review's root files", () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when a key goes into a table only sub-tables define (#2)',
      edits: [
        setAt(readAt('tool', 'pytest', 'minversion'), '8'),
      ],
      spliced: '[tool.pytest.ini_options]\naddopts = "-q"\n\n[tool.pytest]\nminversion = "8"\n',
      text: '[tool.pytest.ini_options]\naddopts = "-q"\n',
    },
    {
      condition: 'when a key goes into a table only an array of tables defines (#2)',
      edits: [
        setAt(readAt('tool', 'uv', 'exclude-newer'), 'x'),
      ],
      spliced: '[[tool.uv.index]]\nname = "a"\n\n[tool.uv]\nexclude-newer = "x"\n',
      text: '[[tool.uv.index]]\nname = "a"\n',
    },
    {
      condition: "when an item goes and a project item's comment goes with the list (#5)",
      edits: [
        removeItemAt(readAt('x'), 1),
      ],
      spliced: 'x = [\n  "build",\n]\n',
      text: 'x = [\n  "build",  # ours\n  "dist",\n]\n',
    },
    {
      condition: 'when an item goes and the comment line after it goes with the list (#5)',
      edits: [
        removeItemAt(readAt('x'), 0),
      ],
      spliced: 'x = [\n  "build",\n]\n',
      text: 'x = [\n  "dist",\n  # the project\'s own:\n  "build",\n]\n',
    },
    {
      condition: 'when an item goes first on a list of items each on its line',
      edits: [
        insertItemAt(readAt('x'), 0, 'z'),
      ],
      spliced: 'x = [\n  "z",\n  "dist",\n]\n',
      text: 'x = [\n  "dist",\n]\n',
    },
    {
      condition:
        'when the last item of a one-line list goes and the list is written one item a line',
      edits: [
        removeItemAt(readAt('x'), 1),
      ],
      spliced: 'x = [\n  "a",\n]\n',
      text: 'x = ["a", "b"]\n',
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

const contract = (
  name: string,
  ...fields: readonly (readonly [
    string,
    YamlValue,
  ])[]
): YamlValue =>
  new Map<string, YamlValue>([
    [
      'name',
      name,
    ],
    ...fields,
  ]);

const readInItem = (name: string, ...keys: readonly string[]): LeafPath => [
  {
    k: 't',
  },
  {
    f: 'name',
    v: name,
  },
  ...readAt(...keys),
];

describe('the TOML editor on arrays of tables', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when a list of tables goes into a table holding other keys',
      edits: [
        setAt(readAt('tool', 'importlinter', 'contracts'), [
          contract('a', [
            'l',
            [
              'x',
            ],
          ]),
        ]),
      ],
      spliced:
        '[tool.importlinter]\nroot_packages = ["shop"]\n\n[[tool.importlinter.contracts]]\nname = "a"\nl = [\n  "x",\n]\n',
      text: '[tool.importlinter]\nroot_packages = ["shop"]\n',
    },
    {
      condition: 'when an item goes after the last item and its sub-table, before another table',
      edits: [
        insertAt(readAt('a', 't'), 1, contract('b')),
      ],
      spliced: '[[a.t]]\nname = "a"\n\n[a.t.s]\nc = 1\n\n[[a.t]]\nname = "b"\n\n[u]\nd = 2\n',
      text: '[[a.t]]\nname = "a"\n\n[a.t.s]\nc = 1\n\n[u]\nd = 2\n',
    },
    {
      condition: 'when an item goes after the last item of a CRLF file without a last end of line',
      edits: [
        insertAt(readAt('t'), 1, contract('b')),
      ],
      spliced: '[[t]]\r\nname = "a"\r\n\r\n[[t]]\r\nname = "b"\r\n',
      text: '[[t]]\r\nname = "a"',
    },
    {
      condition: 'when an item goes before the item at its index, above its comment',
      edits: [
        insertAt(readAt('t'), 0, contract('b')),
      ],
      spliced: '[[t]]\nname = "b"\n\n# c\n[[t]]\nname = "a"\n',
      text: '# c\n[[t]]\nname = "a"\n',
    },
    {
      condition: "when an item goes before the item at its index and that item's comment lines",
      edits: [
        insertAt(readAt('t'), 1, contract('c')),
      ],
      spliced:
        '[[t]]\nname = "a"\n# ours\n\n[[t]]\nname = "c"\n\n# b\n  # its own\n[[t]]\nname = "b"\n',
      text: '[[t]]\nname = "a"\n# ours\n\n# b\n  # its own\n[[t]]\nname = "b"\n',
    },
    {
      condition: 'when a key goes into the keyed item, after its last key',
      edits: [
        setAt(readInItem('b', 'y'), 2),
      ],
      spliced: '[[t]]\nname = "a"\n\n[[t]]\nname = "b"\nx = 1 # c\ny = 2\n',
      text: '[[t]]\nname = "a"\n\n[[t]]\nname = "b"\nx = 1 # c\n',
    },
    {
      condition: "when a keyed item's value changes",
      edits: [
        setAt(readInItem('a', 'x'), 2),
      ],
      spliced: '[[t]]\nname = "a"\nx = 2 # c\n',
      text: '[[t]]\nname = "a"\nx = 1 # c\n',
    },
    {
      condition: "when an item goes into a keyed item's list",
      edits: [
        insertAt(readInItem('a', 'l'), 1, 'y'),
      ],
      spliced: '[[t]]\nname = "a"\nl = [\n  "x",\n  "y",\n]\n',
      text: '[[t]]\nname = "a"\nl = ["x"]\n',
    },
    {
      condition: "when a keyed item's key is removed",
      edits: [
        {
          kind: EditKind.Remove,
          path: readInItem('a', 'x'),
        },
      ],
      spliced: '[[t]]\nname = "a"\n',
      text: '[[t]]\nname = "a"\nx = 1\n',
    },
    {
      condition: 'when no item holds the key',
      edits: [
        setAt(readInItem('b', 'x'), 1),
      ],
      spliced: undefined,
      text: '[[t]]\nname = "a"\n',
    },
    {
      condition: 'when the keyed item lies in no list',
      edits: [
        setAt(readInItem('a', 'x'), 1),
      ],
      spliced: undefined,
      text: '[t]\nname = "a"\n',
    },
    {
      condition: 'when the keyed item is an inline table',
      edits: [
        setAt(readInItem('a', 'x'), 1),
      ],
      spliced: undefined,
      text: 't = [{name = "a"}]\n',
    },
    {
      condition: 'when an item goes into an array of tables an item holds',
      edits: [
        insertAt(readInItem('a', 'u'), 1, contract('b')),
      ],
      spliced: undefined,
      text: '[[t]]\nname = "a"\n\n[[t.u]]\nname = "c"\n',
    },
    {
      condition:
        'when an item goes with its comment, its sub-table and the blank line before them, the next item kept',
      edits: [
        removeAt(readAt('t'), 0),
      ],
      spliced: '[u]\nd = 1\n\n[[t]]\nname = "b"\n',
      text: '[u]\nd = 1\n\n# c\n[[t]]\nname = "a"\n\n[t.s]\nc = 1\n\n[[t]]\nname = "b"\n',
    },
    {
      condition: 'when an item goes right after the key of the item before it',
      edits: [
        removeAt(readAt('t'), 1),
      ],
      spliced: '[[t]]\nname = "a"\n',
      text: '[[t]]\nname = "a"\n[[t]]\nname = "b"\n',
    },
    {
      condition: 'when a whole array of tables goes',
      edits: [
        {
          kind: EditKind.Remove,
          path: readAt('u', 'l'),
        },
      ],
      spliced: '[u]\nd = 1\n',
      text: '[u]\nd = 1\n\n[[u.l]]\nname = "a"\n\n[[u.l]]\nname = "b"\n',
    },
    {
      condition: 'when an item goes where only a table of that name is',
      edits: [
        insertAt(readAt('t'), 0, contract('b')),
      ],
      spliced: undefined,
      text: '[t.s]\nc = 1\n',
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

describe('tomlText.spliceEdit, refusing what it cannot place', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly text: string;
  }>([
    {
      condition: "when a new key's value is a none",
      edit: setAt(readAt('t', 'b'), undefined),
      text: '[t]\n',
    },
    {
      condition: 'when a new table holds what TOML cannot',
      edit: setAt(
        readAt('t'),
        new Map([
          [
            'a',
            [
              undefined,
            ],
          ],
        ]),
      ),
      text: '',
    },
    {
      condition: 'when the new item cannot be written',
      edit: insertAt(readAt('t'), 1, undefined),
      text: '[[t]]\nname = "a"\n',
    },
    {
      condition: 'when the new item goes into an array of tables an item holds',
      edit: insertAt(readInItem('a', 'u'), 1, contract('b')),
      text: '[[t]]\nname = "a"\n\n[[t.u]]\nname = "c"\n',
    },
    {
      condition: 'when the removed item of an array of tables is absent',
      edit: removeAt(readAt('t'), 1),
      text: '[[t]]\nname = "a"\n',
    },
  ])('should refuse the edit $condition', ({ edit, text }) => {
    // Act
    const answer = tomlText.spliceEdit({
      edit,
      text,
    });

    // Assert
    expect(answer).toStrictEqual({
      status: SpliceStatus.Refused,
    });
  });
});

describe('the TOML editor, refusing what it cannot write', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly text: string;
  }>([
    {
      condition: 'when a new table holds what TOML cannot',
      edits: [
        setAt(
          readAt('t'),
          new Map([
            [
              'a',
              [
                undefined,
              ],
            ],
          ]),
        ),
      ],
      text: '',
    },
  ])('should refuse the edit $condition', ({ edits, text }) => {
    // Act
    const answer = spliceAll(tomlText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toBeUndefined();
  });
});

describe('tomlText.spliceEdit, refusing', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: EditSpliced;
  }>([
    {
      condition: 'when the item cannot be written',
      edit: insertAt(readAt('l'), 0, undefined),
      spliced: {
        status: SpliceStatus.Refused,
      },
    },
    {
      condition: 'when the item holds a none',
      edit: insertAt(readAt('l'), 0, [
        undefined,
      ]),
      spliced: {
        status: SpliceStatus.Refused,
      },
    },
  ])('should refuse the edit $condition', ({ edit, spliced }) => {
    // Act
    const answer = tomlText.spliceEdit({
      edit,
      text: 'l = []\n',
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
