import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';
import { createYamlReader } from '@droneey/constitution-model';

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
import type { EditSpliced } from '../../../domain/splice/value-objects';
import { FileText } from '../../../domain/splice/value-objects';
import {
  buildSpliced,
  replaceAt,
  spliceAll,
} from '../../../domain/splice/value-objects/__tests__/splice.fixtures';
import { createYamlText } from '../yaml-text.adapter';

const yamlText = createYamlText({
  yamlReader: createYamlReader(),
});

runFormatTextSuite({
  ...FORMAT_CASES.yaml,
  formatText: yamlText,
  name: 'the YAML text adapter over the yaml package',
});

describe('yamlText.render', () => {
  it.each<{
    readonly condition: string;
    readonly text: string;
    readonly tree: YamlValue;
  }>([
    {
      condition: 'its own key order when a key looks like a number',
      text: 'b: 1\n"404": x\n',
      tree: readTree("{b: 1, '404': x}"),
    },
    {
      condition: 'each tagged leaf as its value when tags sit in a list and a map',
      text: 'a:\n  - x\nb:\n  c: 1\n',
      tree: new Map<string, YamlValue>([
        [
          'a',
          [
            {
              tag: 'regex',
              value: 'x',
            },
          ],
        ],
        [
          'b',
          {
            tag: 'json',
            value: readTree('{c: 1}'),
          },
        ],
      ]),
    },
  ])('should write a tree in $condition', ({ text, tree }) => {
    // Act
    const rendered = yamlText.render(tree);

    // Assert
    expect(rendered).toStrictEqual(FileText.createRendered(text));
  });
});

describe('yamlText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: string;
    readonly text: string;
  }>([
    {
      condition: 'when a scalar changes, its comment kept',
      edit: setAt(readAt('l', 'level'), 'strict'),
      spliced: 'l:\n  level: strict # c\n',
      text: 'l:\n  level: loose # c\n',
    },
    {
      condition: "when a key goes after the map's last pair with its end of line",
      edit: setAt(readAt('l', 'b'), 1),
      spliced: 'l:\r\n  a: 0\r\n  b: 1\r\nc: 2\r\n',
      text: 'l:\r\n  a: 0\r\nc: 2\r\n',
    },
    {
      condition: 'when a map goes in as a new key',
      edit: setAt(readAt('n'), readTree('{a: [x]}')),
      spliced: 'c: 2\nn:\n  a:\n    - x\n',
      text: 'c: 2\n',
    },
    {
      condition: "when a scalar takes a list in its pair's place",
      edit: setAt(readAt('a'), readTree('[x]')),
      spliced: 'a:\n  - x\nb: 1\n',
      text: 'a: s\nb: 1\n',
    },
    {
      condition: "when a scalar takes a text of two lines in its pair's place",
      edit: setAt(readAt('a'), 'x\ny'),
      spliced: 'a: |-\n  x\n  y\nb: 1\n',
      text: 'a: 1\nb: 1\n',
    },
    {
      condition: 'when a pair is removed',
      edit: removeAt(readAt('a')),
      spliced: 'b: 1\n',
      text: 'a:\n  c: 1\nb: 1\n',
    },
    {
      condition: "when a keyed item's field changes",
      edit: setAt(readAt('f', stepToKeyed('n', 'm'), 's'), 'error'),
      spliced: 'f:\n  - n: m\n    s: error\n',
      text: 'f:\n  - n: m\n    s: warn\n',
    },
    {
      condition: 'when a key goes after a list whose last item a comment follows',
      edit: setAt(readAt('n'), 1),
      spliced: 'l:\n  - a: 1\n    # about a\nn: 1\n',
      text: 'l:\n  - a: 1\n    # about a\n',
    },
    {
      condition: 'when a key goes into a map that a last line without an end of line follows',
      edit: setAt(readAt('a', 'y'), 2),
      spliced: 'a:\n  x: 1\n  y: 2\nb: 1',
      text: 'a:\n  x: 1\nb: 1',
    },
    {
      condition: 'when a key goes into a file of comments alone (#11)',
      edit: setAt(readAt('a'), 1),
      spliced: '# nothing yet\na: 1\n',
      text: '# nothing yet\n',
    },
    {
      condition: 'when an item goes and the comments above and after the list stay',
      edit: insertItemAt(readAt('l'), 2, 'c'),
      spliced: '# above\nl: # on l\n  # first\n  - a\n  - b\n  - c\n# after\nm: 1\n',
      text: '# above\nl: # on l\n  # first\n  - a # on a\n  # between\n  - b\n# after\nm: 1\n',
    },
    {
      condition: 'when an item goes after a map item whose last key holds no value',
      edit: insertItemAt(readAt('l'), 1, readTree('{z: 0}')),
      spliced: 'l:\n  - a: 1\n    b:\n  - z: 0\n  - c: 2\n',
      text: 'l:\n  - a: 1\n    b:\n  # about c\n  - c: 2\n',
    },
    {
      condition: 'when an item goes and an item whose value lies under its dash keeps its lines',
      edit: insertItemAt(readAt('l'), 0, 'z'),
      spliced: 'l:\n  - z\n  -\n    a\n',
      text: 'l:\n  -\n    a\n',
    },
    {
      condition: 'when an item goes into an empty list',
      edit: insertItemAt(readAt('l'), 0, 'z'),
      spliced: 'l:\n  - z\nm: 1\n',
      text: 'l: [] # none yet\nm: 1\n',
    },
    {
      condition: 'when an item goes into an indented list of a CRLF file whose item is a map',
      edit: insertItemAt(readAt('a', 'l'), 1, 'z'),
      spliced: 'a:\r\n  l:\r\n    - x: 1\r\n      y: 2\r\n    - z\r\n',
      text: 'a:\r\n  l:\r\n    - x: 1\r\n      y: 2\r\n',
    },
    {
      condition: 'when an item goes after a map item set two blanks past its dash',
      edit: insertItemAt(readAt('l'), 1, 'z'),
      spliced: 'l:\n  -  a: 1\n     b: 2\n  - z\n  - b\n',
      text: 'l:\n  -  a: 1\n     b: 2\n  - b\n',
    },
    {
      condition: 'when an item goes into the list of an explicit key',
      edit: insertItemAt(readAt('l'), 1, 'z'),
      spliced: '? l\n: - a\n  - z\n  - b\n',
      text: '? l\n: - a\n  - b\n',
    },
    {
      condition:
        'when an item goes after an item whose dash a comment line holding a dash parts from its value',
      edit: insertItemAt(readAt('l'), 2, 'z'),
      spliced: 'l:\n  - # first\n# - note\n    a\n  - b\n  - z\n',
      text: 'l:\n  - # first\n# - note\n    a\n  - b\n',
    },
    {
      condition:
        "when an item goes after items whose comments leave their blanks at their lines' ends",
      edit: insertItemAt(readAt('l'), 2, 'z'),
      spliced: 'l:\n  -   \n  - a: 1\n    b: \n  - z\n',
      text: 'l:\n  -   # empty\n  - a: 1\n    b: # on b\n',
    },
    {
      condition: 'when an item is removed before a block text that blanks end the file with',
      edit: removeItemAt(readAt('l'), 0),
      spliced: 'l:\n  - |-\n    a   \n',
      text: 'l:\n  - b\n  - |-\n    a   ',
    },
    {
      condition: 'when the last item of a block list goes, leaving [] (#6)',
      edit: removeItemAt(readAt('l'), 0),
      spliced: 'l: []\nb: 1\n',
      text: 'l:\n  - a\nb: 1\n',
    },
    {
      condition:
        'when the only item, whose last key holds no value, is removed and the comment below stays',
      edit: removeItemAt(readAt('l'), 0),
      spliced: 'l: []\n# about m\nm: 1\n',
      text: 'l:\n  - a: 1\n    b:\n# about m\nm: 1\n',
    },
    {
      condition: 'when an item after a block list item whose last key holds no value is removed',
      edit: removeItemAt(readAt('l'), 1),
      spliced: 'l:\n  - - k:\n',
      text: 'l:\n  - - k:\n  # about b\n  - b\n',
    },
    {
      condition: 'when an item after a map item whose last value is a flow list is removed',
      edit: removeItemAt(readAt('l'), 1),
      spliced: 'l:\n  - a: [1, 2]\n',
      text: 'l:\n  - a: [1, 2] # c\n  - b\n',
    },
    {
      condition: 'when an item after an item that is a block text is removed',
      edit: removeItemAt(readAt('l'), 1),
      spliced: 'l:\n  - |\n    t\n',
      text: 'l:\n  - |\n    t\n  - b\n',
    },
    {
      condition: 'when an item is removed and a map item keeps its tag',
      edit: removeItemAt(readAt('l'), 1),
      spliced: 'l:\n  - !!map\n    a: 1\n',
      text: 'l:\n  - !!map\n    a: 1\n  - b\n',
    },
    {
      condition: 'when an item beside a flow map item and an alias item is removed',
      edit: removeItemAt(readAt('l'), 2),
      spliced: 'a: &a 1\nl:\n  - {b: 1}\n  - *a\n',
      text: 'a: &a 1\nl:\n  - {b: 1}\n  - *a\n  - c\n',
    },
    {
      condition: 'when an item is removed and the comments among the items go',
      edit: removeItemAt(readAt('l'), 1),
      spliced: 'l:\n  - a\n',
      text: 'l:\n  - a # ours\n  # note\n  - b\n',
    },
  ])("should splice the edit by the nodes' ranges $condition", ({ edit, spliced, text }) => {
    // Act
    const answer = spliceAll(yamlText, {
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
      condition: 'when a key goes after a last line that holds no end of line',
      edit: setAt(readAt('b'), 2),
      spliced: buildSpliced('a: 1\nb: 2\n', replaceAt(4, 4, '\nb: 2\n')),
      text: 'a: 1',
    },
    {
      condition: 'when an item goes before a last line that holds no end of line',
      edit: insertItemAt(readAt('l'), 1, 'c'),
      spliced: buildSpliced('l:\n  - a\n  - c\nb: 1', replaceAt(5, 9, '- a\n  - c\n')),
      text: 'l:\n  - a\nb: 1',
    },
    {
      condition: 'when a key goes into an empty text',
      edit: setAt(readAt('a'), 1),
      spliced: buildSpliced('a: 1\n', replaceAt(0, 0, 'a: 1\n')),
      text: '',
    },
    {
      condition: 'when an empty map goes in as a new key',
      edit: setAt(readAt('n'), readTree('{}')),
      spliced: buildSpliced('c: 2\nn: {}\n', replaceAt(5, 5, 'n: {}\n')),
      text: 'c: 2\n',
    },
    {
      condition: 'when a key without a value goes',
      edit: removeAt(readAt('a')),
      spliced: buildSpliced('b: 1\n', replaceAt(0, 4, '')),
      text: '? a\nb: 1\n',
    },
    {
      condition: 'when a key written over two lines goes',
      edit: removeAt(readAt('a\nb')),
      spliced: buildSpliced('c: 1\n', replaceAt(0, 13, '')),
      text: '? |-\n  a\n  b\nc: 1\n',
    },
    {
      condition: 'when a map of three keys goes in as an item',
      edit: insertItemAt(readAt('l'), 1, readTree('{a: 1, b: 2, c: 3}')),
      spliced: buildSpliced(
        'l:\n  - x\n  - a: 1\n    b: 2\n    c: 3\n',
        replaceAt(5, 9, '- x\n  - a: 1\n    b: 2\n    c: 3\n'),
      ),
      text: 'l:\n  - x\n',
    },
    {
      condition: 'when an item goes into a list one of whose items holds an anchor',
      edit: insertItemAt(readAt('l'), 0, 'x'),
      spliced: buildSpliced(
        'l:\n  - x\n  - &x a\n  - b\n',
        replaceAt(5, 18, '- x\n  - &x a\n  - b\n'),
      ),
      text: 'l:\n  - &x a\n  - b\n',
    },
  ])('should own the span it wrote $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = yamlText.spliceEdit({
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
      condition: 'when the path runs through an alias',
      edit: setAt(readAt('l', 'level'), 'strict'),
      text: 'd: &d\n  level: loose\nl: *d\n',
    },
    {
      condition: 'when the path runs on past an alias',
      edit: setAt(readAt('l', 'level', 'x'), 1),
      text: 'd: &d\n  level: loose\nl: *d\n',
    },
    {
      condition: 'when the scalar holds an anchor',
      edit: setAt(readAt('a'), 2),
      text: 'a: &x 1\n',
    },
    {
      condition: 'when the only item of a list that holds an anchor is removed',
      edit: removeItemAt(readAt('l'), 0),
      text: 'l: &ref\n  - a\n',
    },
    {
      condition: 'when a flow map would change',
      edit: setAt(readAt('l', 'level'), 'strict'),
      text: 'l: {level: loose}\n',
    },
    {
      condition: 'when a key goes into a flow map',
      edit: setAt(readAt('l', 'b'), 1),
      text: 'l: {a: 0}\n',
    },
    {
      condition: 'when an item goes into a flow list',
      edit: insertItemAt(readAt('l'), 0, 'x'),
      text: 'l: [a]\n',
    },
    {
      condition: 'when the only item of a flow list goes',
      edit: removeItemAt(readAt('l'), 0),
      text: 'l: [a]\n',
    },
    {
      condition: 'when an item goes into an empty list that is the whole document',
      edit: insertItemAt([], 0, 'x'),
      text: '[]\n',
    },
    {
      condition: 'when the only item of a list that is the whole document goes',
      edit: removeItemAt([], 0),
      text: '- a\n',
    },
    {
      condition: 'when the keyed item is absent',
      edit: setAt(readAt('f', stepToKeyed('n', 'z'), 's'), 1),
      text: 'f:\n  - n: m\n',
    },
    {
      condition: 'when a keyed item is set whole',
      edit: setAt(readAt('f', stepToKeyed('n', 'm')), readTree('{}')),
      text: 'f:\n  - n: m\n',
    },
    {
      condition: 'when a keyed item is removed as a key',
      edit: removeAt(readAt('f', stepToKeyed('n', 'm'))),
      text: 'f:\n  - n: m\n',
    },
    {
      condition: 'when a keyed item is looked for in a map',
      edit: setAt(readAt('f', stepToKeyed('n', 'm')), 1),
      text: 'f:\n  n: m\n',
    },
    {
      condition: 'when a keyed item is looked for in a scalar',
      edit: setAt(readAt('f', stepToKeyed('n', 'm'), 's'), 1),
      text: 'f: 1\n',
    },
    {
      condition: 'when a list item is set by its value',
      edit: setAt(readAt('l', stepToItem('a')), 'b'),
      text: 'l:\n  - a\n',
    },
    {
      condition: 'when a key goes under a scalar',
      edit: setAt(readAt('a', 'b'), 1),
      text: 'a: 1\n',
    },
    {
      condition: 'when the removed pair is absent',
      edit: removeAt(readAt('z')),
      text: 'a: 1\n',
    },
    {
      condition: 'when the removed pair lies under an absent key',
      edit: removeAt(readAt('z', 'y')),
      text: 'a: 1\n',
    },
    {
      condition: 'when an item goes into a list under an absent key',
      edit: insertItemAt(readAt('z', 'y'), 0, 'x'),
      text: 'a: 1\n',
    },
    {
      condition: 'when an item goes from a list under an absent key',
      edit: removeItemAt(readAt('z', 'y'), 0),
      text: 'a: 1\n',
    },
    {
      condition: 'when the removed item lies one past the last',
      edit: removeItemAt(readAt('l'), 1),
      text: 'l:\n  - a\n',
    },
    {
      condition: 'when the whole document, a scalar, is set',
      edit: setAt([], 2),
      text: '1\n',
    },
    {
      condition: 'when the text holds two documents',
      edit: setAt(readAt('a'), 2),
      text: 'a: 1\n---\nb: 2\n',
    },
    {
      condition: 'when the text holds an error after the edited key',
      edit: setAt(readAt('a'), 2),
      text: 'a: 1\nb: [\n',
    },
  ])('should refuse the edit $condition', ({ edit, text }) => {
    // Act
    const answer = yamlText.spliceEdit({
      edit,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(FileText.notSpliced);
  });

  it('should leave no text that reads as YAML when a key goes after a key written without a value', () => {
    // Act
    const answer = spliceAll(yamlText, {
      edits: [
        setAt(readAt('n'), 1),
      ],
      text: '? a\n',
    });

    // Assert
    expect(answer).toBeUndefined();
  });
});
