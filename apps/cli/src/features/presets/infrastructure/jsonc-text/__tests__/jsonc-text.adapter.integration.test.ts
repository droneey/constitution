import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { FORMAT_CASES } from '../../../application/contracts/__tests__/format-text.cases.fixtures';
import { runFormatTextSuite } from '../../../application/contracts/__tests__/format-text.suite';
import type { Edit } from '../../../domain/shared/value-objects';
import {
  insertItemAt,
  removeAt,
  removeItemAt,
  setAt,
} from '../../../domain/shared/value-objects/__tests__/edit.fixtures';
import {
  readAt,
  stepToItem,
  stepToKeyed,
} from '../../../domain/shared/value-objects/__tests__/leaf-path.fixtures';
import { readTree } from '../../../domain/shared/value-objects/__tests__/tree.fixtures';
import type { EditSpliced, Parsed } from '../../../domain/splice/value-objects';
import { FileText } from '../../../domain/splice/value-objects';
import {
  buildSpliced,
  replaceAt,
  spliceAll,
} from '../../../domain/splice/value-objects/__tests__/splice.fixtures';
import { createJsoncText } from '../jsonc-text.adapter';

const jsonText = createJsoncText();

runFormatTextSuite({
  ...FORMAT_CASES.json,
  formatText: jsonText,
  name: 'the JSON text adapter over jsonc-parser',
});

describe('jsonText.parse', () => {
  it.each<{
    readonly condition: string;
    readonly parsed: Parsed;
    readonly text: string;
  }>([
    {
      condition: 'when the text is JSON with comments and a trailing comma',
      parsed: FileText.createParsed(readTree('{a: [1, null], b: {c: true}}')),
      text: '{\n  // c\n  "a": [1, null],\n  "b": {"c": true},\n}\n',
    },
    {
      condition: 'when the text holds a comment alone',
      parsed: FileText.unparsed,
      text: '// x\n',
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
      tree: readTree("{'2': [1, null], '1': {}, e: []}"),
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
        value: readTree('{a: 1}'),
      },
    },
  ])('should write what JSON.stringify writes $condition', ({ text, tree }) => {
    // Act
    const rendered = jsonText.render(tree);

    // Assert
    expect(rendered).toStrictEqual(FileText.createRendered(text));
  });

  it('should refuse the tree when it holds a number JSON cannot hold', () => {
    // Act
    const rendered = jsonText.render(Number.NaN);

    // Assert
    expect(rendered).toStrictEqual(FileText.unrendered);
  });
});

describe('jsonText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: string;
    readonly text: string;
  }>([
    {
      condition: "when a key is added with the file's tab indent",
      edit: setAt(readAt('b'), 1),
      spliced: '{\r\n\t"a": 0,\r\n\t"b": 1\r\n}',
      text: '{\r\n\t"a": 0\r\n}',
    },
    {
      condition: 'when a plain item is removed by its value',
      edit: removeAt(readAt('l', stepToItem(1))),
      spliced: '{"l": []}',
      text: '{"l": [1]}',
    },
    {
      condition: 'when a key goes into a tsconfig whose own list stays on one line (#3)',
      edit: setAt(readAt('extends'), './g.json'),
      spliced: '{\n  // ours\n  "include": ["src", "tests"],\n  "extends": "./g.json"\n}\n',
      text: '{\n  // ours\n  "include": ["src", "tests"]\n}\n',
    },
    {
      condition: 'when a key goes after a last key that holds a comment (#3)',
      edit: setAt(readAt('b'), true),
      spliced: '{\n\t"a": 1, // ours\n\t"b": true\n}',
      text: '{\n\t"a": 1 // ours\n}',
    },
    {
      condition: 'when the last key goes and the one before it keeps its comment (#4)',
      edit: removeAt(readAt('strict')),
      spliced: '{\n  "target": "ES2022" // keep\n}\n',
      text: '{\n  "target": "ES2022", // keep\n  "strict": true\n}\n',
    },
    {
      condition: 'when a key goes and the comment after its comma stays (#4)',
      edit: removeAt(readAt('a')),
      spliced: '{ // about b (ours)\n "b": 2 }',
      text: '{ "a": 1, // about b (ours)\n "b": 2 }',
    },
    {
      condition: 'when an item goes before the item at its index, on its own line as they are',
      edit: insertItemAt(readAt('l'), 0, 'x'),
      spliced: '{"l": [\n  "x",\n  "y"\n]}',
      text: '{"l": [\n  "y"\n]}',
    },
    {
      condition: 'when an item goes and the line comment after the opening bracket stays as it is',
      edit: insertItemAt(readAt('l'), 1, 'z'),
      spliced: '{\r\n  "l": [\t  // c  \r\n    "a",\r\n    "z"\r\n  ]\r\n}\r\n',
      text: '{\r\n  "l": [\t  // c  \r\n    "a", // on a\r\n  ]\r\n}\r\n',
    },
    {
      condition: 'when the only item goes and the block comment after the opening bracket stays',
      edit: removeItemAt(readAt('l'), 0),
      spliced: '{\n  "l": [ /* c */\n  ]\n}\n',
      text: '{\n  "l": [ /* c */\n    "a"\n  ]\n}\n',
    },
    {
      condition: 'when an item goes and a block comment sharing its line with an item goes',
      edit: insertItemAt(readAt('l'), 0, 'z'),
      spliced: '{"l": [\n  "z",\n  "a",\n  "b"\n]}',
      text: '{"l": [ /* a */ "a",\n  "b"\n]}',
    },
    {
      condition: 'when an item goes and the comments around the list stay',
      edit: insertItemAt(readAt('l'), 1, 'b'),
      spliced: '{\n  // above\n  "l": [\n    "a",\n    "b"\n  ] // after\n}\n',
      text: '{\n  // above\n  "l": ["a"] // after\n}\n',
    },
    {
      condition:
        'when an item goes into an indented list of a CRLF file that holds a map and a list',
      edit: insertItemAt(readAt('a', 'l'), 2, 'z'),
      spliced:
        '{\r\n  "a": {\r\n    "l": [\r\n      {"k": 1},\r\n      [2],\r\n      "z"\r\n    ]\r\n  }\r\n}\r\n',
      text: '{\r\n  "a": {\r\n    "l": [{"k": 1}, [2]]\r\n  }\r\n}\r\n',
    },
    {
      condition:
        'when an item goes and a block comment that opens with a slash stays after the opening bracket',
      edit: insertItemAt(readAt('l'), 1, 'z'),
      spliced: '{"l": [ /*/ x */\n  "a",\n  "z"\n]}',
      text: '{"l": [ /*/ x */\n  "a"\n]}',
    },
    {
      condition: 'when a map goes in as an item',
      edit: insertItemAt(readAt('l'), 1, readTree('{k: 1}')),
      spliced: '{"l": [\n  "a",\n  {\n    "k": 1\n  }\n]}',
      text: '{"l": ["a"]}',
    },
    {
      condition: 'when an item goes and a comment after the first item on the opening line goes',
      edit: insertItemAt(readAt('l'), 1, 'z'),
      spliced: '{"l": [\n  "a",\n  "z"\n]}',
      text: '{"l": [ "a" /* c */\n]}',
    },
    {
      condition: 'when the last key on its own line goes',
      edit: removeAt(readAt('b')),
      spliced: '{"a": 1\n }',
      text: '{"a": 1,\n "b": 2}',
    },
    {
      condition: 'when the last key goes after a comment on its line',
      edit: removeAt(readAt('b')),
      spliced: '{"a": 1 /* c */ }',
      text: '{"a": 1, /* c */ "b": 2}',
    },
    {
      condition: 'when a key goes that starts where a comment ends',
      edit: removeAt(readAt('a')),
      spliced: '{/* c */"b": 2}',
      text: '{/* c */"a": 1, "b": 2}',
    },
    {
      condition: 'when a key goes after a trailing comma, keeping the style',
      edit: setAt(readAt('b'), 1),
      spliced: '{"a": 1, "b": 1,}',
      text: '{"a": 1,}',
    },
    {
      condition:
        'when a key goes after a trailing comma its closing brace shares the last CRLF line with',
      edit: setAt(readAt('b'), 1),
      spliced: '{\r\n  "a": 1,\r\n  "b": 1,}',
      text: '{\r\n  "a": 1,}',
    },
    {
      condition: 'when a key goes after a comment its closing brace shares a line with',
      edit: setAt(readAt('b'), 1),
      spliced: '{\n  "a": 1, /* c */\n  "b": 1}',
      text: '{\n  "a": 1 /* c */}',
    },
    {
      condition: 'when a key goes into a nested object file written with trailing commas',
      edit: setAt(readAt('extends'), readTree('[./x.json]')),
      spliced:
        '{\n  "formatter": {\n    "indentStyle": "space",\n  },\n  "extends": [\n    "./x.json"\n  ],\n}\n',
      text: '{\n  "formatter": {\n    "indentStyle": "space",\n  },\n}\n',
    },
    {
      condition: 'when a key goes after a trailing comma a comment follows',
      edit: setAt(readAt('b'), 1),
      spliced: '{\n  "a": 1, // ours\n  "b": 1,\n}\n',
      text: '{\n  "a": 1, // ours\n}\n',
    },
    {
      condition: 'when a key holding a glob goes, its `/*` being no comment',
      edit: removeAt(readAt('ignore')),
      spliced: '{\n  "b": 2\n}\n',
      text: '{\n  "ignore": ["**/*.gen.*", "**/*.gen/**"],\n  "b": 2\n}\n',
    },
  ])('should splice the edit $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = spliceAll(jsonText, {
      edits: [
        edit,
      ],
      text,
    });

    // Assert
    expect(answer).toBe(spliced);
  });

  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: EditSpliced;
    readonly text: string;
  }>([
    {
      condition: 'when a list goes in as a new key after an entry sharing its line',
      edit: setAt(readAt('b'), readTree('[1]')),
      spliced: buildSpliced(
        '{ "x": 0, "a": 1, "b": [\n  1\n]}',
        replaceAt(16, 16, ', "b": [\n  1\n]'),
      ),
      text: '{ "x": 0, "a": 1}',
    },
    {
      condition: 'when the field of a keyed item changes after a plain item and another keyed one',
      edit: setAt(readAt('l', stepToKeyed('n', 'b'), 's'), 2),
      spliced: buildSpliced('{"l": [1, {"n": "a"}, {"n": "b", "s": 2}]}', replaceAt(38, 39, '2')),
      text: '{"l": [1, {"n": "a"}, {"n": "b", "s": 1}]}',
    },
    {
      condition: 'when a key goes into an empty map on a line of its own',
      edit: setAt(readAt('m', 'a'), 1),
      spliced: buildSpliced('{"m":\n{\n  "a": 1\n}\n}', replaceAt(7, 7, '\n  "a": 1\n')),
      text: '{"m":\n{}\n}',
    },
    {
      condition: 'when a list goes into an empty map as a new key',
      edit: setAt(readAt('m', 'a'), readTree('[1]')),
      spliced: buildSpliced(
        '{"m": {\n  "a": [\n    1\n  ]\n}}',
        replaceAt(7, 7, '\n  "a": [\n    1\n  ]\n'),
      ),
      text: '{"m": {}}',
    },
    {
      condition: 'when a key goes into an empty map right after a comment',
      edit: setAt(readAt('m', 'a'), 1),
      spliced: buildSpliced('{"m": /* c */{\n  "a": 1\n}}', replaceAt(14, 14, '\n  "a": 1\n')),
      text: '{"m": /* c */{}}',
    },
    {
      condition: 'when a key goes into an empty map whose lines hold a blank one',
      edit: setAt(readAt('a'), 1),
      spliced: buildSpliced('{\n  \n  "a": 1\n}', replaceAt(5, 5, '  "a": 1\n')),
      text: '{\n  \n}',
    },
    {
      condition: 'when an item goes into an empty list over two lines',
      edit: insertItemAt(readAt('l'), 0, 'x'),
      spliced: buildSpliced('{"l": [\n  "x"\n]}', replaceAt(6, 9, '[\n  "x"\n]')),
      text: '{"l": [\n]}',
    },
    {
      condition: 'when a key alone before but not after on its line goes',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{\n  "b": 2\n}', replaceAt(4, 12, '')),
      text: '{\n  "a": 1, "b": 2\n}',
    },
    {
      condition: 'when a key goes with the two blanks after its comma',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{"b": 2}', replaceAt(1, 10, '')),
      text: '{"a": 1,  "b": 2}',
    },
    {
      condition: 'when a key goes with no blank after its comma',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{"b": 2}', replaceAt(1, 8, '')),
      text: '{"a": 1,"b": 2}',
    },
    {
      condition:
        'when a key sharing its line with the brace before it goes, the line after it its own',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{\n "b": 2}', replaceAt(1, 8, '')),
      text: '{"a": 1,\n "b": 2}',
    },
    {
      condition: 'when the only item of a list between blanks goes',
      edit: removeItemAt(readAt('l'), 0),
      spliced: buildSpliced('{"l": []}', replaceAt(6, 11, '[]')),
      text: '{"l": [ 1 ]}',
    },
    {
      condition: 'when the only key of a map between blanks goes',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('{ }', replaceAt(2, 9, '')),
      text: '{ "a": 1 }',
    },
    {
      condition: 'when a middle key alone on its line goes',
      edit: removeAt(readAt('b')),
      spliced: buildSpliced('{\n  "a": 1,\n  "c": 3\n}', replaceAt(12, 22, '')),
      text: '{\n  "a": 1,\n  "b": 2,\n  "c": 3\n}',
    },
    {
      condition: 'when the last key goes after a comma a blank follows its sibling',
      edit: removeAt(readAt('b')),
      spliced: buildSpliced('{"a": 1 }', replaceAt(8, 16, '')),
      text: '{"a": 1 , "b": 2}',
    },
    {
      condition: 'when a list goes in as a new key in a file indented by four spaces',
      edit: setAt(readAt('b'), readTree('[1]')),
      spliced: buildSpliced(
        '{\n    "a": 0,\n    "b": [\n        1\n    ]\n}',
        replaceAt(12, 12, ',\n    "b": [\n        1\n    ]'),
      ),
      text: '{\n    "a": 0\n}',
    },
    {
      condition: 'when an item goes and the comment among the items goes',
      edit: removeItemAt([], 0),
      spliced: buildSpliced('[\n  2\n]', replaceAt(0, 13, '[\n  2\n]')),
      text: '[/* c */1, 2]',
    },
    {
      condition: 'when a key goes into a blank file (#11)',
      edit: setAt(readAt('a'), 1),
      spliced: buildSpliced('{\n  "a": 1\n}\n', {
        end: 2,
        start: 0,
      }),
      text: ' \n',
    },
  ])('should own the span it wrote $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = jsonText.spliceEdit({
      edit,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });

  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly text: string;
  }>([
    {
      condition: 'when the keyed item is absent',
      edit: removeAt(readAt('l', stepToKeyed('n', 'z'), 's')),
      text: '{"l": [{"n": "a"}]}',
    },
    {
      condition: 'when a step into a list finds a scalar',
      edit: insertItemAt(readAt('a', stepToItem(1)), 0, 1),
      text: '{"a": 1}',
    },
    {
      condition: 'when the parent of a new key is absent',
      edit: setAt(readAt('x', 'y'), 1),
      text: '{}',
    },
    {
      condition: 'when the whole file is set',
      edit: setAt([], 1),
      text: '{}',
    },
    {
      condition: 'when the text is no JSON',
      edit: setAt(readAt('a'), 1),
      text: '{',
    },
    {
      condition: 'when a key goes under a value that is no object',
      edit: setAt(readAt('a', 'b'), 1),
      text: '{"a": 1}\n',
    },
    {
      condition: 'when the removed item lies one past the last',
      edit: removeItemAt(readAt('l'), 1),
      text: '{"l": ["a"]}',
    },
    {
      condition: 'when a key goes into an empty map holding a comment',
      edit: setAt(readAt('m', 'a'), 1),
      text: '{"m": { /* x */ }}',
    },
    {
      condition: 'when the last key that goes holds a comment in its own span',
      edit: removeAt(readAt('b')),
      text: '{"a": 1, "b": /* c */ 2}',
    },
    {
      condition: 'when the last key goes, its own line holding a comment',
      edit: removeAt(readAt('b')),
      text: '{"a": 1,\n "b": /* c */ 2}',
    },
    {
      condition: 'when a key is looked for in a list of lists',
      edit: setAt(readAt('l', 'a'), 2),
      text: '{"l": [["a", 1]]}',
    },
    {
      condition: 'when a null item is looked for in a map',
      edit: removeAt(readAt('a', stepToItem(undefined))),
      text: '{"a": {"b": null}}',
    },
    {
      condition: 'when a key goes into an empty map with a number JSON cannot hold',
      edit: setAt(readAt('m', 'a'), Number.NaN),
      text: '{"m": {}}',
    },
    {
      condition: 'when an item JSON cannot hold goes into a list',
      edit: insertItemAt(readAt('l'), 0, Number.NaN),
      text: '{"l": [1]}',
    },
    {
      condition: 'when a new key takes a number JSON cannot hold',
      edit: setAt(readAt('b'), Number.NaN),
      text: '{"a": 1}',
    },
    {
      condition: 'when a key is set to a number JSON cannot hold',
      edit: setAt(readAt('a'), Number.NaN),
      text: '{"a": 1}',
    },
    {
      condition: 'when a key is set to a list holding a number JSON cannot hold',
      edit: setAt(readAt('a'), readTree('[.inf]')),
      text: '{"a": 1}',
    },
    {
      condition: 'when a key is set to a map holding a number JSON cannot hold',
      edit: setAt(readAt('a'), readTree('{b: .nan}')),
      text: '{"a": 1}',
    },
    {
      condition: 'when an item set by its value goes under a map',
      edit: setAt(readAt('a', stepToItem(1)), 1),
      text: '{"a": {}}',
    },
    {
      condition: 'when an item goes into a scalar',
      edit: insertItemAt(readAt('l'), 0, 'x'),
      text: '{"l": 1}',
    },
    {
      condition: 'when the whole file is removed',
      edit: removeAt([]),
      text: '{"a": 1}',
    },
    {
      condition: 'when the removed key is absent',
      edit: removeAt(readAt('z')),
      text: '{"a": 1}',
    },
    {
      condition: 'when a key two deep goes into an empty file',
      edit: setAt(readAt('a', 'b'), 1),
      text: '',
    },
    {
      condition: 'when a key is removed from an empty file',
      edit: removeAt(readAt('a')),
      text: '',
    },
    {
      condition: 'when an empty file is set whole',
      edit: setAt([], 1),
      text: '',
    },
    {
      condition: 'when an empty file takes an item set by its value',
      edit: setAt(readAt(stepToItem(1)), 1),
      text: '',
    },
    {
      condition: 'when an empty file takes a number JSON cannot hold',
      edit: setAt(readAt('a'), Number.NaN),
      text: '',
    },
  ])('should refuse the edit $condition', ({ edit, text }) => {
    // Act
    const answer = jsonText.spliceEdit({
      edit,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(FileText.notSpliced);
  });
});
