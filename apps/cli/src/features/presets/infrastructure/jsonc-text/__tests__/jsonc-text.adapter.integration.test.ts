import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { FORMAT_CASES } from '../../../application/contracts/__tests__/format-text.cases.fixtures';
import { runFormatTextSuite } from '../../../application/contracts/__tests__/format-text.suite';
import type { Edit, LeafPath } from '../../../domain/shared/value-objects';
import { EditKind } from '../../../domain/shared/value-objects';
import type { EditSpliced, Parsed, Replacement, Span } from '../../../domain/splice/value-objects';
import { FileText } from '../../../domain/splice/value-objects';
import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';
import { createJsoncText } from '../jsonc-text.adapter';

const jsonText = createJsoncText();

runFormatTextSuite({
  ...FORMAT_CASES.json,
  formatText: jsonText,
  name: 'the JSON text adapter over jsonc-parser',
});

const readAt = (...keys: readonly string[]): LeafPath =>
  keys.map((k) => ({
    k,
  }));

import { ParseStatus, RenderStatus } from '../../../domain/splice/value-objects';

describe('jsonText.parse', () => {
  it.each<{
    readonly condition: string;
    readonly parsed: Parsed;
    readonly text: string;
  }>([
    {
      condition: 'when the text is JSON with comments and a trailing comma',
      parsed: {
        status: ParseStatus.Parsed,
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
        status: ParseStatus.Parsed,
        tree: new Map(),
      },
      text: ' \n',
    },
    {
      condition: 'when the text holds a comment alone',
      parsed: {
        status: ParseStatus.Unparsed,
      },
      text: '// x\n',
    },
    {
      condition: 'when the text breaks off',
      parsed: {
        status: ParseStatus.Unparsed,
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
      status: RenderStatus.Rendered,
      text,
    });
  });

  it('should refuse the tree when it holds a number JSON cannot hold', () => {
    // Act
    const rendered = jsonText.render(Number.NaN);

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Unrendered,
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
          path: readAt('b'),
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
          list: readAt('l'),
        },
      ],
      spliced: '{"l": [\n  2\n]}',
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
          path: readAt('x', 'y'),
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
          path: readAt('a'),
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
          path: readAt('a', 'b'),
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
          path: readAt('a'),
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

const setAt = (path: LeafPath, setting: YamlValue): Edit => ({
  kind: EditKind.Set,
  path,
  value: setting,
});

const removeAt = (path: LeafPath): Edit => ({
  kind: EditKind.Remove,
  path,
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

describe("the JSON editor on the review's root files", () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when a key goes into a tsconfig whose own list stays on one line (#3)',
      edits: [
        setAt(readAt('extends'), './g.json'),
      ],
      spliced: '{\n  // ours\n  "include": ["src", "tests"],\n  "extends": "./g.json"\n}\n',
      text: '{\n  // ours\n  "include": ["src", "tests"]\n}\n',
    },
    {
      condition: 'when a key goes into a compact package.json (#3)',
      edits: [
        setAt(readAt('x'), 1),
      ],
      spliced: '{"name":"lens","private":true, "x": 1}',
      text: '{"name":"lens","private":true}',
    },
    {
      condition: 'when a key goes after a last key that holds a comment (#3)',
      edits: [
        setAt(readAt('b'), true),
      ],
      spliced: '{\n\t"a": 1, // ours\n\t"b": true\n}',
      text: '{\n\t"a": 1 // ours\n}',
    },
    {
      condition: 'when the last key goes and the one before it keeps its comment (#4)',
      edits: [
        removeAt(readAt('strict')),
      ],
      spliced: '{\n  "target": "ES2022" // keep\n}\n',
      text: '{\n  "target": "ES2022", // keep\n  "strict": true\n}\n',
    },
    {
      condition: 'when a key goes and the comment after its comma stays (#4)',
      edits: [
        removeAt(readAt('a')),
      ],
      spliced: '{ // about b (ours)\n "b": 2 }',
      text: '{ "a": 1, // about b (ours)\n "b": 2 }',
    },
    {
      condition: 'when a key goes alone on its line before another (#4)',
      edits: [
        removeAt(readAt('a')),
      ],
      spliced: '{\n  "b": 2\n}',
      text: '{\n  "a": 1,\n  "b": 2\n}',
    },
    {
      condition: 'when an item goes into an empty list',
      edits: [
        insertItemAt(readAt('l'), 0, 'x'),
      ],
      spliced: '{"l": [\n  "x"\n]}',
      text: '{"l": []}',
    },
    {
      condition: 'when an item goes before the item readAt its index, on its own line as they are',
      edits: [
        insertItemAt(readAt('l'), 0, 'x'),
      ],
      spliced: '{"l": [\n  "x",\n  "y"\n]}',
      text: '{"l": [\n  "y"\n]}',
    },
    {
      condition:
        'when an item goes before the item at its index on one line, the list then one item a line',
      edits: [
        insertItemAt(readAt('l'), 0, 'x'),
      ],
      spliced: '{"l": [\n  "x",\n  "y"\n]}',
      text: '{"l": ["y"]}',
    },
    {
      condition: 'when a key goes into an empty map on one line',
      edits: [
        setAt(readAt('m', 'a'), 1),
      ],
      spliced: '{"m": {\n  "a": 1\n}}',
      text: '{"m": {}}',
    },
    {
      condition: 'when a key goes into an empty map over two lines',
      edits: [
        setAt(readAt('a'), 1),
      ],
      spliced: '{\n  "a": 1\n}\n',
      text: '{\n}\n',
    },
    {
      condition: 'when a key goes into an empty file (#11)',
      edits: [
        setAt(readAt('a'), 1),
        setAt(readAt('b'), 2),
      ],
      spliced: '{\n  "a": 1,\n  "b": 2\n}\n',
      text: '',
    },
    {
      condition: 'when an item goes and the line comment after the opening bracket stays as it is',
      edits: [
        insertItemAt(readAt('l'), 1, 'z'),
      ],
      spliced: '{\r\n  "l": [\t  // c  \r\n    "a",\r\n    "z"\r\n  ]\r\n}\r\n',
      text: '{\r\n  "l": [\t  // c  \r\n    "a", // on a\r\n  ]\r\n}\r\n',
    },
    {
      condition: 'when the only item goes and the block comment after the opening bracket stays',
      edits: [
        removeItemAt(readAt('l'), 0),
      ],
      spliced: '{\n  "l": [ /* c */\n  ]\n}\n',
      text: '{\n  "l": [ /* c */\n    "a"\n  ]\n}\n',
    },
    {
      condition: 'when an item goes and a block comment sharing its line with an item goes',
      edits: [
        insertItemAt(readAt('l'), 0, 'z'),
      ],
      spliced: '{"l": [\n  "z",\n  "a",\n  "b"\n]}',
      text: '{"l": [ /* a */ "a",\n  "b"\n]}',
    },
    {
      condition: 'when an item goes and the comments around the list stay',
      edits: [
        insertItemAt(readAt('l'), 1, 'b'),
      ],
      spliced: '{\n  // above\n  "l": [\n    "a",\n    "b"\n  ] // after\n}\n',
      text: '{\n  // above\n  "l": ["a"] // after\n}\n',
    },
    {
      condition:
        'when an item goes into an indented list of a CRLF file that holds a map and a list',
      edits: [
        insertItemAt(readAt('a', 'l'), 2, 'z'),
      ],
      spliced:
        '{\r\n  "a": {\r\n    "l": [\r\n      {"k": 1},\r\n      [2],\r\n      "z"\r\n    ]\r\n  }\r\n}\r\n',
      text: '{\r\n  "a": {\r\n    "l": [{"k": 1}, [2]]\r\n  }\r\n}\r\n',
    },
    {
      condition:
        'when an item goes and a block comment that opens with a slash stays after the opening bracket',
      edits: [
        insertItemAt(readAt('l'), 1, 'z'),
      ],
      spliced: '{"l": [ /*/ x */\n  "a",\n  "z"\n]}',
      text: '{"l": [ /*/ x */\n  "a"\n]}',
    },
    {
      condition: 'when a map goes in as an item',
      edits: [
        insertItemAt(
          readAt('l'),
          1,
          new Map([
            [
              'k',
              1,
            ],
          ]),
        ),
      ],
      spliced: '{"l": [\n  "a",\n  {\n    "k": 1\n  }\n]}',
      text: '{"l": ["a"]}',
    },
    {
      condition: 'when an item goes and a comment after the first item on the opening line goes',
      edits: [
        insertItemAt(readAt('l'), 1, 'z'),
      ],
      spliced: '{"l": [\n  "a",\n  "z"\n]}',
      text: '{"l": [ "a" /* c */\n]}',
    },
    {
      condition: 'when the removed item lies one past the last',
      edits: [
        removeItemAt(readAt('l'), 1),
      ],
      spliced: undefined,
      text: '{"l": ["a"]}',
    },
    {
      condition: 'when the last key on its own line goes',
      edits: [
        removeAt(readAt('b')),
      ],
      spliced: '{"a": 1\n }',
      text: '{"a": 1,\n "b": 2}',
    },
    {
      condition: 'when the last key goes after a comment on its line',
      edits: [
        removeAt(readAt('b')),
      ],
      spliced: '{"a": 1 /* c */ }',
      text: '{"a": 1, /* c */ "b": 2}',
    },
    {
      condition: 'when a key goes that starts where a comment ends',
      edits: [
        removeAt(readAt('a')),
      ],
      spliced: '{/* c */"b": 2}',
      text: '{/* c */"a": 1, "b": 2}',
    },
    {
      condition: 'when the last item goes and the comment among the items goes',
      edits: [
        removeItemAt(readAt('l'), 1),
      ],
      spliced: '{"l": [\n  1\n]}',
      text: '{"l": [1, /* x */ 2]}',
    },
    {
      condition:
        'when a key goes after a trailing comma, keeping the style (switch dry run, defect 1)',
      edits: [
        setAt(readAt('b'), 1),
      ],
      spliced: '{"a": 1, "b": 1,}',
      text: '{"a": 1,}',
    },
    {
      condition: 'when a key goes after a trailing comma its closing brace shares a line with',
      edits: [
        setAt(readAt('b'), 1),
      ],
      spliced: '{\n  "a": 1,\n  "b": 1,}',
      text: '{\n  "a": 1,}',
    },
    {
      condition:
        'when a key goes after a trailing comma its closing brace shares the last CRLF line with',
      edits: [
        setAt(readAt('b'), 1),
      ],
      spliced: '{\r\n  "a": 1,\r\n  "b": 1,}',
      text: '{\r\n  "a": 1,}',
    },
    {
      condition: 'when a key goes after a comment its closing brace shares a line with',
      edits: [
        setAt(readAt('b'), 1),
      ],
      spliced: '{\n  "a": 1, /* c */\n  "b": 1}',
      text: '{\n  "a": 1 /* c */}',
    },
    {
      condition: 'when a key goes into a nested object file written with trailing commas',
      edits: [
        setAt(readAt('extends'), [
          './x.json',
        ]),
      ],
      spliced:
        '{\n  "formatter": {\n    "indentStyle": "space",\n  },\n  "extends": [\n    "./x.json"\n  ],\n}\n',
      text: '{\n  "formatter": {\n    "indentStyle": "space",\n  },\n}\n',
    },
    {
      condition: 'when a key goes after a trailing comma a comment follows',
      edits: [
        setAt(readAt('b'), 1),
      ],
      spliced: '{\n  "a": 1, // ours\n  "b": 1,\n}\n',
      text: '{\n  "a": 1, // ours\n}\n',
    },
    {
      condition: 'when a glob item goes, its `/*` being no comment (switch dry run, defect 2)',
      edits: [
        removeItemAt(readAt('ignore'), 1),
        insertItemAt(readAt('ignore'), 0, '**/*.gen/**'),
      ],
      spliced: '{\n  "ignore": [\n    "**/*.gen/**",\n    "**/*.gen.*"\n  ]\n}\n',
      text: '{\n  "ignore": ["**/*.gen.*", "**/*.gen/**"]\n}\n',
    },
    {
      condition: 'when a number JSON cannot hold is set',
      edits: [
        setAt(readAt('a'), Number.NaN),
      ],
      spliced: undefined,
      text: '{"a": 1}',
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

describe('the JSON editor, refusing what it cannot write', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly text: string;
  }>([
    {
      condition: 'when a list holding a number JSON cannot hold is set',
      edits: [
        setAt(readAt('a'), [
          Number.POSITIVE_INFINITY,
        ]),
      ],
      text: '{"a": 1}',
    },
    {
      condition: 'when a map holding a number JSON cannot hold is set',
      edits: [
        setAt(
          readAt('a'),
          new Map([
            [
              'b',
              Number.NaN,
            ],
          ]),
        ),
      ],
      text: '{"a": 1}',
    },
    {
      condition: 'when a key goes into an empty map holding a comment',
      edits: [
        setAt(readAt('m', 'a'), 1),
      ],
      text: '{"m": { /* x */ }}',
    },
    {
      condition: 'when an item JSON cannot hold goes into a list',
      edits: [
        insertItemAt(readAt('l'), 0, Number.NaN),
      ],
      text: '{"l": [1]}',
    },
    {
      condition: 'when the last key that goes holds a comment in its own span',
      edits: [
        removeAt(readAt('b')),
      ],
      text: '{"a": 1, "b": /* c */ 2}',
    },
    {
      condition: 'when an empty file takes a number JSON cannot hold',
      edits: [
        setAt(readAt('a'), Number.NaN),
      ],
      text: '',
    },
  ])('should refuse the edit $condition', ({ edits, text }) => {
    // Act
    const answer = spliceAll(jsonText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toBeUndefined();
  });
});

const buildSpliced = (text: string, owned: readonly (Replacement | Span)[]): EditSpliced =>
  FileText.editSpliced(text, owned);

describe('jsonText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: EditSpliced;
    readonly text: string;
  }>([
    {
      condition: 'when a list goes in as a new key after an entry sharing its line',
      edit: setAt(
        readAt('b'),
        [
          1,
        ],
      ),
      spliced: buildSpliced('{ "x": 0, "a": 1, "b": [\n  1\n]}', [
        {
          end: 16,
          start: 16,
          text: ', "b": [\n  1\n]',
        },
      ]),
      text: '{ "x": 0, "a": 1}',
    },
    {
      condition: 'when a keyed field changes after a plain item',
      edit: setAt(
        [
          ...readAt('l'),
          {
            f: 'n',
            v: 'a',
          },
          ...readAt('s'),
        ],
        2,
      ),
      spliced: buildSpliced('{"l": [1, {"n": "a", "s": 2}]}', [
        {
          end: 27,
          start: 26,
          text: '2',
        },
      ]),
      text: '{"l": [1, {"n": "a", "s": 1}]}',
    },
    {
      condition: 'when a key goes into an empty map on one line of a text ending its line',
      edit: setAt(readAt('m', 'a'), 1),
      spliced: buildSpliced('{"m": {\n  "a": 1\n}}\n', [
        {
          end: 7,
          start: 7,
          text: '\n  "a": 1\n',
        },
      ]),
      text: '{"m": {}}\n',
    },
    {
      condition: 'when a key goes into an empty map on a line of its own',
      edit: setAt(readAt('m', 'a'), 1),
      spliced: buildSpliced('{"m":\n{\n  "a": 1\n}\n}', [
        {
          end: 7,
          start: 7,
          text: '\n  "a": 1\n',
        },
      ]),
      text: '{"m":\n{}\n}',
    },
    {
      condition: 'when a list goes into an empty map as a new key',
      edit: setAt(
        readAt('m', 'a'),
        [
          1,
        ],
      ),
      spliced: buildSpliced('{"m": {\n  "a": [\n    1\n  ]\n}}', [
        {
          end: 7,
          start: 7,
          text: '\n  "a": [\n    1\n  ]\n',
        },
      ]),
      text: '{"m": {}}',
    },
    {
      condition: 'when a key goes into an empty map right after a comment',
      edit: setAt(readAt('m', 'a'), 1),
      spliced: buildSpliced('{"m": /* c */{\n  "a": 1\n}}', [
        {
          end: 14,
          start: 14,
          text: '\n  "a": 1\n',
        },
      ]),
      text: '{"m": /* c */{}}',
    },
    {
      condition: 'when a key goes into an empty map whose lines hold a blank one',
      edit: setAt(readAt('a'), 1),
      spliced: buildSpliced('{\n  \n  "a": 1\n}', [
        {
          end: 5,
          start: 5,
          text: '  "a": 1\n',
        },
      ]),
      text: '{\n  \n}',
    },
    {
      condition: 'when an item goes into an empty list over two lines',
      edit: insertItemAt(readAt('l'), 0, 'x'),
      spliced: buildSpliced('{"l": [\n  "x"\n]}', [
        {
          end: 9,
          start: 6,
          text: '[\n  "x"\n]',
        },
      ]),
      text: '{"l": [\n]}',
    },
    {
      condition: 'when a key goes after a trailing comma on a last line of its own',
      edit: setAt(readAt('b'), 1),
      spliced: buildSpliced('{\n  "a": 1,\n  "b": 1,\n}', [
        {
          end: 11,
          start: 11,
          text: '\n  "b": 1,',
        },
      ]),
      text: '{\n  "a": 1,\n}',
    },
    {
      condition: 'when a key alone before but not after on its line goes',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{\n  "b": 2\n}', [
        {
          end: 12,
          start: 4,
          text: '',
        },
      ]),
      text: '{\n  "a": 1, "b": 2\n}',
    },
    {
      condition: 'when a key goes with the two blanks after its comma',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{"b": 2}', [
        {
          end: 10,
          start: 1,
          text: '',
        },
      ]),
      text: '{"a": 1,  "b": 2}',
    },
    {
      condition: 'when a key goes with no blank after its comma',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{"b": 2}', [
        {
          end: 8,
          start: 1,
          text: '',
        },
      ]),
      text: '{"a": 1,"b": 2}',
    },
    {
      condition:
        'when a key sharing its line with the brace before it goes, the line after it its own',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{\n "b": 2}', [
        {
          end: 8,
          start: 1,
          text: '',
        },
      ]),
      text: '{"a": 1,\n "b": 2}',
    },
    {
      condition: 'when the only item of a list between blanks goes',
      edit: removeItemAt(readAt('l'), 0),
      spliced: buildSpliced('{"l": []}', [
        {
          end: 11,
          start: 6,
          text: '[]',
        },
      ]),
      text: '{"l": [ 1 ]}',
    },
    {
      condition: 'when the only key of a map between blanks goes',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{ }', [
        {
          end: 9,
          start: 2,
          text: '',
        },
      ]),
      text: '{ "a": 1 }',
    },
    {
      condition: 'when a middle key alone on its line goes',
      edit: removeAt(readAt('b')),
      spliced: buildSpliced('{\n  "a": 1,\n  "c": 3\n}', [
        {
          end: 22,
          start: 12,
          text: '',
        },
      ]),
      text: '{\n  "a": 1,\n  "b": 2,\n  "c": 3\n}',
    },
    {
      condition: 'when the last key goes after a comma a blank follows its sibling',
      edit: removeAt(readAt('b')),
      spliced: buildSpliced('{"a": 1 }', [
        {
          end: 16,
          start: 8,
          text: '',
        },
      ]),
      text: '{"a": 1 , "b": 2}',
    },
    {
      condition: 'when a key goes three keys deep',
      edit: setAt(readAt('a', 'b', 'c'), 1),
      spliced: buildSpliced('{"a": {"b": {\n  "c": 1\n}}}', [
        {
          end: 13,
          start: 13,
          text: '\n  "c": 1\n',
        },
      ]),
      text: '{"a": {"b": {}}}',
    },
    {
      condition: 'when a list goes in as a new key in a file indented by four spaces',
      edit: setAt(
        readAt('b'),
        [
          1,
        ],
      ),
      spliced: buildSpliced('{\n    "a": 0,\n    "b": [\n        1\n    ]\n}', [
        {
          end: 12,
          start: 12,
          text: ',\n    "b": [\n        1\n    ]',
        },
      ]),
      text: '{\n    "a": 0\n}',
    },
    {
      condition: 'when an item goes and the comment among the items goes',
      edit: removeItemAt([], 0),
      spliced: buildSpliced('[\n  2\n]', [
        {
          end: 13,
          start: 0,
          text: '[\n  2\n]',
        },
      ]),
      text: '[/* c */1, 2]',
    },
    {
      condition: 'when a key goes into a blank file',
      edit: setAt(readAt('a'), 1),
      spliced: buildSpliced('{\n  "a": 1\n}\n', [
        {
          end: 2,
          start: 0,
        },
      ]),
      text: ' \n',
    },
    {
      condition: 'when a key is looked for in a list of lists',
      edit: setAt(readAt('l', 'a'), 2),
      spliced: FileText.notSpliced,
      text: '{"l": [["a", 1]]}',
    },
    {
      condition: 'when a null item is looked for in a map',
      edit: removeAt([
        ...readAt('a'),
        {
          i: undefined,
        },
      ]),
      spliced: FileText.notSpliced,
      text: '{"a": {"b": null}}',
    },
    {
      condition: 'when a key goes into an empty map with a number JSON cannot hold',
      edit: setAt(readAt('m', 'a'), Number.NaN),
      spliced: FileText.notSpliced,
      text: '{"m": {}}',
    },
    {
      condition: 'when an item JSON cannot hold goes into an empty list',
      edit: insertItemAt(readAt('l'), 0, Number.NaN),
      spliced: FileText.notSpliced,
      text: '{"l": []}',
    },
    {
      condition: 'when an item JSON cannot hold goes into a list',
      edit: insertItemAt(readAt('l'), 0, Number.NaN),
      spliced: FileText.notSpliced,
      text: '{"l": [1]}',
    },
    {
      condition: 'when a key JSON cannot hold goes in as a new key',
      edit: setAt(readAt('b'), Number.NaN),
      spliced: FileText.notSpliced,
      text: '{"a": 1}',
    },
    {
      condition: 'when a key is set to a number JSON cannot hold',
      edit: setAt(readAt('a'), Number.NaN),
      spliced: FileText.notSpliced,
      text: '{"a": 1}',
    },
    {
      condition: 'when a key is set to a list holding a number JSON cannot hold',
      edit: setAt(readAt('a'), [
        Number.POSITIVE_INFINITY,
      ]),
      spliced: FileText.notSpliced,
      text: '{"a": 1}',
    },
    {
      condition: 'when a key is set to a map holding a number JSON cannot hold',
      edit: setAt(
        readAt('a'),
        new Map([
          [
            'b',
            Number.NaN,
          ],
        ]),
      ),
      spliced: FileText.notSpliced,
      text: '{"a": 1}',
    },
    {
      condition: 'when the last key goes, its own line holding a comment',
      edit: removeAt(readAt('b')),
      spliced: FileText.notSpliced,
      text: '{"a": 1,\n "b": /* c */ 2}',
    },
    {
      condition: 'when an item set by its value goes under a map',
      edit: setAt(
        [
          ...readAt('a'),
          {
            i: 1,
          },
        ],
        1,
      ),
      spliced: FileText.notSpliced,
      text: '{"a": {}}',
    },
    {
      condition: 'when an item goes into a scalar',
      edit: insertItemAt(readAt('l'), 0, 'x'),
      spliced: FileText.notSpliced,
      text: '{"l": 1}',
    },
    {
      condition: 'when the whole file is removed',
      edit: removeAt([]),
      spliced: FileText.notSpliced,
      text: '{"a": 1}',
    },
    {
      condition: 'when the removed key is absent',
      edit: removeAt(readAt('z')),
      spliced: FileText.notSpliced,
      text: '{"a": 1}',
    },
    {
      condition: 'when a key two deep goes into an empty file',
      edit: setAt(readAt('a', 'b'), 1),
      spliced: FileText.notSpliced,
      text: '',
    },
    {
      condition: 'when a key is removed from an empty file',
      edit: removeAt(readAt('a')),
      spliced: FileText.notSpliced,
      text: '',
    },
    {
      condition: 'when an empty file is set whole',
      edit: setAt([], 1),
      spliced: FileText.notSpliced,
      text: '',
    },
    {
      condition: 'when an empty file takes an item set by its value',
      edit: setAt(
        [
          {
            i: 1,
          },
        ],
        1,
      ),
      spliced: FileText.notSpliced,
      text: '',
    },
    {
      condition: 'when an empty file takes a number JSON cannot hold',
      edit: setAt(readAt('a'), Number.NaN),
      spliced: FileText.notSpliced,
      text: '',
    },
  ])('should splice the edit $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = jsonText.spliceEdit({
      edit,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
