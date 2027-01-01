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
import type { Rendered } from '../../../domain/splice/value-objects';
import { FileText } from '../../../domain/splice/value-objects';
import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';
import { createTomlText } from '../toml-text.adapter';

const tomlText = createTomlText();

runFormatTextSuite({
  ...FORMAT_CASES.toml,
  formatText: tomlText,
  name: 'the TOML text adapter over toml-eslint-parser and smol-toml',
});

describe('tomlText.render', () => {
  it.each<{
    readonly condition: string;
    readonly rendered: Rendered;
    readonly tree: string;
  }>([
    {
      condition: 'when the tree is a map',
      rendered: FileText.createRendered('a = 1\n\n[t]\nb = [\n  1,\n]\n'),
      tree: '{a: 1, t: {b: [1]}}',
    },
    {
      condition: 'when a list holds lists',
      rendered: FileText.createRendered('a = [\n  [\n    1,\n    2,\n  ],\n  [],\n]\n'),
      tree: '{a: [[1, 2], []]}',
    },
    {
      condition: 'when the tree is a list',
      rendered: FileText.unrendered,
      tree: '[]',
    },
    {
      condition: 'when a leaf is none',
      rendered: FileText.unrendered,
      tree: '{a: [null]}',
    },
  ])('should write the file $condition', ({ rendered, tree }) => {
    // Act
    const written = tomlText.render(readTree(tree));

    // Assert
    expect(written).toStrictEqual(rendered);
  });
});

describe('tomlText.parse', () => {
  it('should read a date as its text when a file holds one', () => {
    // Act
    const parsed = tomlText.parse('d = 1970-01-01T00:00:00Z\n');

    // Assert
    expect(parsed).toStrictEqual(
      FileText.createParsed(readTree('{d: "1970-01-01T00:00:00.000Z"}')),
    );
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

describe('tomlText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: string;
    readonly text: string;
  }>([
    {
      condition: 'when a value changes, its comment kept',
      edit: setAt(readAt('t', 'a'), 2),
      spliced: '[t]\n  a = 2 # c\n',
      text: '[t]\n  a = 1 # c\n',
    },
    {
      condition: "when a key goes after its table's last key",
      edit: setAt(readAt('t', 'b'), 'x'),
      spliced: '[t]\r\n  a = 1\r\n  b = "x"\r\n\r\n[u]\r\n',
      text: '[t]\r\n  a = 1\r\n\r\n[u]\r\n',
    },
    {
      condition: 'when a bare key of several letters goes into a table that holds none',
      edit: setAt(readAt('t', 'ab'), true),
      spliced: '[t]\nab = true\n',
      text: '[t]\n',
    },
    {
      condition: 'when a new key needs quotes',
      edit: setAt(readAt('t', 'a b'), 1),
      spliced: '[t]\n"a b" = 1\n',
      text: '[t]\n',
    },
    {
      condition: 'when a quoted key changes',
      edit: setAt(readAt('a b'), 2),
      spliced: '"a b" = 2\n',
      text: '"a b" = 1\n',
    },
    {
      condition: 'when a key goes to the top of a file of tables',
      edit: setAt(readAt('k'), 1),
      spliced: 'k = 1\n[t]\n',
      text: '[t]\n',
    },
    {
      condition: 'when a key goes into an empty file',
      edit: setAt(readAt('k'), 1),
      spliced: 'k = 1\n',
      text: '',
    },
    {
      condition: 'when a key holding a list goes after the top keys',
      edit: setAt(readAt('b'), readTree('[1]')),
      spliced: 'a = 1\nb = [\n  1,\n]\n',
      text: 'a = 1\n',
    },
    {
      condition: 'when a key goes before another table of a file without a last end of line',
      edit: setAt(readAt('t', 'c'), 3),
      spliced: '[t]\na = 1\nc = 3\n[u]\nb = 2',
      text: '[t]\na = 1\n[u]\nb = 2',
    },
    {
      condition: 'when a new table goes at the end, with its own tables and a quoted key',
      edit: setAt(readAt('n'), readTree('{a b: 1, s: {c: x}}')),
      spliced: 'j = 0\n\n[n]\n"a b" = 1\n\n[n.s]\nc = "x"\n',
      text: 'j = 0',
    },
    {
      condition: 'when a key goes into a table only sub-tables define',
      edit: setAt(readAt('tool', 'pytest', 'minversion'), '8'),
      spliced: '[tool.pytest.ini_options]\naddopts = "-q"\n\n[tool.pytest]\nminversion = "8"\n',
      text: '[tool.pytest.ini_options]\naddopts = "-q"\n',
    },
    {
      condition: 'when a key goes into a table only an array of tables defines',
      edit: setAt(readAt('tool', 'uv', 'exclude-newer'), 'x'),
      spliced: '[[tool.uv.index]]\nname = "a"\n\n[tool.uv]\nexclude-newer = "x"\n',
      text: '[[tool.uv.index]]\nname = "a"\n',
    },
    {
      condition: "when a key's table is named only by an item of an array of tables",
      edit: setAt(readAt('t', '0', 'b'), 2),
      spliced: '[[t]]\na = 1\n\n[t.0]\nb = 2\n',
      text: '[[t]]\na = 1\n',
    },
    {
      condition: 'when a key is removed with its comment',
      edit: removeAt(readAt('t', 'a')),
      spliced: '[t]\nb = 2\n',
      text: '[t]\na = 1 # c\nb = 2\n',
    },
    {
      condition: 'when an indented value of a CRLF file becomes a list',
      edit: setAt(readAt('t', 'l'), readTree('[a]')),
      spliced: '[t]\r\n  l = [\r\n    "a",\r\n  ]\r\n',
      text: '[t]\r\n  l = 1\r\n',
    },
    {
      condition: 'when an item goes before the item at its index',
      edit: insertItemAt(readAt('l'), 0, 'z'),
      spliced: 'l = [\n  "z",\n  "a",\n]\n',
      text: 'l = ["a"]\n',
    },
    {
      condition: 'when an item goes into an empty list',
      edit: insertItemAt(readAt('l'), 0, 1),
      spliced: 'l = [\n  1,\n]\n',
      text: 'l = []\n',
    },
    {
      condition: 'when a list goes after the last item of a list of one item a line',
      edit: insertItemAt(readAt('l'), 1, readTree('[1]')),
      spliced: 'l = [\n  "a",\n  [\n    1,\n  ],\n]\n',
      text: 'l = [\n  "a",\n]\n',
    },
    {
      condition: 'when an item goes and the comment after the opening bracket stays as it is',
      edit: insertItemAt(readAt('l'), 1, 'z'),
      spliced: 'l = [\t  # c  \r\n  "a",\r\n  "z",\r\n]\r\n',
      text: 'l = [\t  # c  \r\n  "a",\r\n]\r\n',
    },
    {
      condition: 'when an item goes and the comments around the list stay',
      edit: insertItemAt(readAt('l'), 1, 'b'),
      spliced: '# above\nl = [\n  "a",\n  "b",\n] # after\n',
      text: '# above\nl = ["a"] # after\n',
    },
    {
      condition:
        'when an item goes into an indented list of a CRLF file that holds a list and a table',
      edit: insertItemAt(readAt('t', 'l'), 2, 'z'),
      spliced: '[t]\r\n  l = [\r\n    [1, 2],\r\n    { a = 1 },\r\n    "z",\r\n  ]\r\n',
      text: '[t]\r\n  l = [[1, 2], { a = 1 }]\r\n',
    },
    {
      condition: 'when the only item is removed',
      edit: removeItemAt(readAt('l'), 0),
      spliced: 'l = []\n',
      text: 'l = [1]\n',
    },
    {
      condition: 'when the only item goes and the comment after the opening bracket stays',
      edit: removeItemAt(readAt('l'), 0),
      spliced: 'l = [ # c\n]\n',
      text: 'l = [ # c\n  "a",\n]\n',
    },
    {
      condition: 'when the last item is removed and another list follows',
      edit: removeItemAt(readAt('l'), 1),
      spliced: 'l = [\n  1,\n]\nm = [3, 4]\n',
      text: 'l = [1, 2]\nm = [3, 4]\n',
    },
    {
      condition: "when an item goes and a project item's comment goes with the list",
      edit: removeItemAt(readAt('x'), 1),
      spliced: 'x = [\n  "build",\n]\n',
      text: 'x = [\n  "build",  # ours\n  "dist",\n]\n',
    },
    {
      condition: 'when an item goes and the comment line after it goes with the list',
      edit: removeItemAt(readAt('x'), 0),
      spliced: 'x = [\n  "build",\n]\n',
      text: 'x = [\n  "dist",\n  # the project\'s own:\n  "build",\n]\n',
    },
  ])('should splice the edit $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = spliceAll(tomlText, {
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
    readonly spliced: string;
    readonly text: string;
  }>([
    {
      condition: 'when a list of tables goes into a table holding other keys',
      edit: setAt(readAt('tool', 'importlinter', 'contracts'), readTree('[{name: a, l: [x]}]')),
      spliced:
        '[tool.importlinter]\nroot_packages = ["shop"]\n\n[[tool.importlinter.contracts]]\nname = "a"\nl = [\n  "x",\n]\n',
      text: '[tool.importlinter]\nroot_packages = ["shop"]\n',
    },
    {
      condition: 'when an item goes after the last item and its sub-table, before another table',
      edit: insertItemAt(readAt('a', 't'), 1, readTree('{name: b}')),
      spliced: '[[a.t]]\nname = "a"\n\n[a.t.s]\nc = 1\n\n[[a.t]]\nname = "b"\n\n[u]\nd = 2\n',
      text: '[[a.t]]\nname = "a"\n\n[a.t.s]\nc = 1\n\n[u]\nd = 2\n',
    },
    {
      condition: 'when an item goes after the last item of a CRLF file without a last end of line',
      edit: insertItemAt(readAt('t'), 1, readTree('{name: b}')),
      spliced: '[[t]]\r\nname = "a"\r\n\r\n[[t]]\r\nname = "b"\r\n',
      text: '[[t]]\r\nname = "a"',
    },
    {
      condition: 'when an item goes before the item at its index, above its comment',
      edit: insertItemAt(readAt('t'), 0, readTree('{name: b}')),
      spliced: '[[t]]\nname = "b"\n\n# c\n[[t]]\nname = "a"\n',
      text: '# c\n[[t]]\nname = "a"\n',
    },
    {
      condition: "when an item goes before the item at its index and that item's comment lines",
      edit: insertItemAt(readAt('t'), 1, readTree('{name: c}')),
      spliced:
        '[[t]]\nname = "a"\n# ours\n\n[[t]]\nname = "c"\n\n# b\n  # its own\n[[t]]\nname = "b"\n',
      text: '[[t]]\nname = "a"\n# ours\n\n# b\n  # its own\n[[t]]\nname = "b"\n',
    },
    {
      condition: 'when a key goes into the keyed item, after its last key',
      edit: setAt(readAt('t', stepToKeyed('name', 'b'), 'y'), 2),
      spliced: '[[t]]\nname = "a"\n\n[[t]]\nname = "b"\nx = 1 # c\ny = 2\n',
      text: '[[t]]\nname = "a"\n\n[[t]]\nname = "b"\nx = 1 # c\n',
    },
    {
      condition: "when a keyed item's value changes",
      edit: setAt(readAt('t', stepToKeyed('name', 'a'), 'x'), 2),
      spliced: '[[t]]\nname = "a"\nx = 2 # c\n',
      text: '[[t]]\nname = "a"\nx = 1 # c\n',
    },
    {
      condition: "when an item goes into a keyed item's list",
      edit: insertItemAt(readAt('t', stepToKeyed('name', 'a'), 'l'), 1, 'y'),
      spliced: '[[t]]\nname = "a"\nl = [\n  "x",\n  "y",\n]\n',
      text: '[[t]]\nname = "a"\nl = ["x"]\n',
    },
    {
      condition: "when a keyed item's key is removed",
      edit: removeAt(readAt('t', stepToKeyed('name', 'a'), 'x')),
      spliced: '[[t]]\nname = "a"\n',
      text: '[[t]]\nname = "a"\nx = 1\n',
    },
    {
      condition:
        'when an item goes with its comment, its sub-table and the blank line before them, the next item kept',
      edit: removeItemAt(readAt('t'), 0),
      spliced: '[u]\nd = 1\n\n[[t]]\nname = "b"\n',
      text: '[u]\nd = 1\n\n# c\n[[t]]\nname = "a"\n\n[t.s]\nc = 1\n\n[[t]]\nname = "b"\n',
    },
    {
      condition: 'when an item goes right after the key of the item before it',
      edit: removeItemAt(readAt('t'), 1),
      spliced: '[[t]]\nname = "a"\n',
      text: '[[t]]\nname = "a"\n[[t]]\nname = "b"\n',
    },
    {
      condition: 'when a whole array of tables goes',
      edit: removeAt(readAt('u', 'l')),
      spliced: '[u]\nd = 1\n',
      text: '[u]\nd = 1\n\n[[u.l]]\nname = "a"\n\n[[u.l]]\nname = "b"\n',
    },
  ])('should splice an array of tables $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = spliceAll(tomlText, {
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
    readonly text: string;
  }>([
    {
      condition: 'when the text is no TOML',
      edit: setAt(readAt('a'), 1),
      text: 'a = = 1',
    },
    {
      condition: 'when the whole file is set',
      edit: setAt([], readTree('{}')),
      text: '',
    },
    {
      condition: 'when the path runs through a keyed item',
      edit: setAt(readAt(stepToKeyed('n', 'x')), 1),
      text: '',
    },
    {
      condition: 'when the value is an inline table',
      edit: setAt(readAt('t'), 1),
      text: 't = {a = 1}\n',
    },
    {
      condition: 'when a held key would take a table',
      edit: setAt(readAt('a'), readTree('{}')),
      text: 'a = 1\n',
    },
    {
      condition: "when a new key's value is a none",
      edit: setAt(readAt('t', 'b'), undefined),
      text: '[t]\n',
    },
    {
      condition: 'when a new table holds what TOML cannot',
      edit: setAt(readAt('t'), readTree('{a: [null]}')),
      text: '',
    },
    {
      condition: 'when the removed key is absent',
      edit: removeAt(readAt('a')),
      text: '',
    },
    {
      condition: 'when the removed path runs through a list item past a key',
      edit: removeAt(readAt('a', stepToItem(0))),
      text: 'a = 1\n',
    },
    {
      condition: 'when the list is a scalar',
      edit: insertItemAt(readAt('l'), 0, 1),
      text: 'l = 1\n',
    },
    {
      condition: "when the list's key is absent",
      edit: insertItemAt(readAt('l'), 0, 1),
      text: '',
    },
    {
      condition: 'when the item cannot be written',
      edit: insertItemAt(readAt('l'), 0, undefined),
      text: 'l = []\n',
    },
    {
      condition: 'when the item holds a none',
      edit: insertItemAt(readAt('l'), 0, readTree('[null]')),
      text: 'l = []\n',
    },
    {
      condition: 'when the removed item lies one past the last',
      edit: removeItemAt(readAt('l'), 1),
      text: 'l = [1]\n',
    },
    {
      condition: 'when the list runs through a list item',
      edit: removeItemAt(readAt(stepToItem('a')), 0),
      text: 'a = [1]\n',
    },
    {
      condition: 'when no item holds the key',
      edit: setAt(readAt('t', stepToKeyed('name', 'b'), 'x'), 1),
      text: '[[t]]\nname = "a"\n',
    },
    {
      condition: 'when the keyed item lies in no list',
      edit: setAt(readAt('t', stepToKeyed('name', 'a'), 'x'), 1),
      text: '[t]\nname = "a"\n',
    },
    {
      condition: 'when the keyed item is an inline table',
      edit: setAt(readAt('t', stepToKeyed('name', 'a'), 'x'), 1),
      text: 't = [{name = "a"}]\n',
    },
    {
      condition: 'when an item goes where only a table of that name is',
      edit: insertItemAt(readAt('t'), 0, readTree('{name: b}')),
      text: '[t.s]\nc = 1\n',
    },
    {
      condition: 'when the new item of an array of tables cannot be written',
      edit: insertItemAt(readAt('t'), 1, undefined),
      text: '[[t]]\nname = "a"\n',
    },
    {
      condition: 'when the new item goes into an array of tables an item holds',
      edit: insertItemAt(readAt('t', stepToKeyed('name', 'a'), 'u'), 1, readTree('{name: b}')),
      text: '[[t]]\nname = "a"\n\n[[t.u]]\nname = "c"\n',
    },
    {
      condition: 'when the removed item of an array of tables is absent',
      edit: removeItemAt(readAt('t'), 1),
      text: '[[t]]\nname = "a"\n',
    },
  ])('should refuse the edit $condition', ({ edit, text }) => {
    // Act
    const answer = tomlText.spliceEdit({
      edit,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(FileText.notSpliced);
  });

  it('should leave no text that reads as TOML when a key inside an inline table changes', () => {
    // Act
    const answer = spliceAll(tomlText, {
      edits: [
        setAt(readAt('t', 'a'), 2),
      ],
      text: 't = {a = 1}\n',
    });

    // Assert
    expect(answer).toBeUndefined();
  });
});
