import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';
import { createYamlReader } from '@droneey/constitution-model';

import { FORMAT_CASES } from '../../../application/contracts/__tests__/format-text.cases.fixtures';
import { runFormatTextSuite } from '../../../application/contracts/__tests__/format-text.suite';
import type { Edit, LeafPath } from '../../../domain/shared/value-objects';
import { EditKind } from '../../../domain/shared/value-objects';
import { createYamlText } from '../yaml-text.adapter';

const yamlText = createYamlText({
  yamlReader: createYamlReader(),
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

runFormatTextSuite({
  ...FORMAT_CASES.yaml,
  formatText: yamlText,
  name: 'the YAML text adapter over the yaml package',
});

import type { EditSpliced, Replacement } from '../../../domain/splice/value-objects';
import { FileText, RenderStatus } from '../../../domain/splice/value-objects';
import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';

const buildSpliced = (text: string, owned: readonly Replacement[]): EditSpliced =>
  FileText.editSpliced(text, owned);

const removeKeyAt = (path: LeafPath): Edit => ({
  kind: EditKind.Remove,
  path,
});

describe('the YAML text adapter, splicing', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when a scalar changes, its comment kept',
      edits: [
        setAt(readAt('l', 'level'), 'strict'),
      ],
      spliced: 'l:\n  level: strict # c\n',
      text: 'l:\n  level: loose # c\n',
    },
    {
      condition: "when a key goes after the map's last pair with its end of line",
      edits: [
        setAt(readAt('l', 'b'), 1),
      ],
      spliced: 'l:\r\n  a: 0\r\n  b: 1\r\nc: 2\r\n',
      text: 'l:\r\n  a: 0\r\nc: 2\r\n',
    },
    {
      condition: 'when a map goes in as a new key',
      edits: [
        setAt(
          readAt('n'),
          new Map([
            [
              'a',
              [
                'x',
              ],
            ],
          ]),
        ),
      ],
      spliced: 'c: 2\nn:\n  a:\n    - x\n',
      text: 'c: 2\n',
    },
    {
      condition: "when a scalar takes a list in its pair's place",
      edits: [
        setAt(readAt('a'), [
          'x',
        ]),
      ],
      spliced: 'a:\n  - x\nb: 1\n',
      text: 'a: s\nb: 1\n',
    },
    {
      condition: 'when a pair is removed',
      edits: [
        {
          kind: EditKind.Remove,
          path: readAt('a'),
        },
      ],
      spliced: 'b: 1\n',
      text: 'a:\n  c: 1\nb: 1\n',
    },
    {
      condition: 'when items go first and last and one goes',
      edits: [
        insertAt(readAt('l'), 0, 'z'),
        removeAt(readAt('l'), 1),
        insertAt(
          readAt('l'),
          2,
          new Map([
            [
              'n',
              1,
            ],
            [
              'm',
              2,
            ],
          ]),
        ),
      ],
      spliced: 'l:\n  - z\n  - b\n  - n: 1\n    m: 2\n',
      text: 'l:\n  - a\n  - b\n',
    },
    {
      condition: "when a keyed item's field changes",
      edits: [
        setAt(
          [
            ...readAt('f'),
            {
              f: 'n',
              v: 'm',
            },
            ...readAt('s'),
          ],
          'error',
        ),
      ],
      spliced: 'f:\n  - n: m\n    s: error\n',
      text: 'f:\n  - n: m\n    s: warn\n',
    },
    {
      condition: 'when the path runs through an alias',
      edits: [
        setAt(readAt('l', 'level'), 'strict'),
      ],
      spliced: undefined,
      text: 'd: &d\n  level: loose\nl: *d\n',
    },
    {
      condition: 'when the scalar holds an anchor',
      edits: [
        setAt(readAt('a'), 2),
      ],
      spliced: undefined,
      text: 'a: &x 1\n',
    },
    {
      condition: 'when a flow map would change',
      edits: [
        setAt(readAt('l', 'level'), 'strict'),
      ],
      spliced: undefined,
      text: 'l: {level: loose}\n',
    },
    {
      condition: 'when a key goes into a flow map',
      edits: [
        setAt(readAt('l', 'b'), 1),
      ],
      spliced: undefined,
      text: 'l: {a: 0}\n',
    },
    {
      condition: 'when an item goes into a flow list',
      edits: [
        insertAt(readAt('l'), 0, 'x'),
      ],
      spliced: undefined,
      text: 'l: [a]\n',
    },
    {
      condition: 'when the keyed item is absent',
      edits: [
        setAt(
          [
            ...readAt('f'),
            {
              f: 'n',
              v: 'z',
            },
            ...readAt('s'),
          ],
          1,
        ),
      ],
      spliced: undefined,
      text: 'f:\n  - n: m\n',
    },
    {
      condition: 'when a keyed item is set whole',
      edits: [
        setAt(
          [
            ...readAt('f'),
            {
              f: 'n',
              v: 'm',
            },
          ],
          new Map(),
        ),
      ],
      spliced: undefined,
      text: 'f:\n  - n: m\n',
    },
    {
      condition: 'when the text holds two documents',
      edits: [
        setAt(readAt('a'), 2),
      ],
      spliced: undefined,
      text: 'a: 1\n---\nb: 2\n',
    },
    {
      condition: 'when the text is no YAML',
      edits: [
        setAt(readAt('a'), 2),
      ],
      spliced: undefined,
      text: 'a: [\n',
    },
    {
      condition: 'when the whole document is set',
      edits: [
        setAt([], 1),
      ],
      spliced: undefined,
      text: 'a: 1\n',
    },
    {
      condition: "when a scalar takes a text of two lines in its pair's place",
      edits: [
        setAt(readAt('a'), 'x\ny'),
      ],
      spliced: 'a: |-\n  x\n  y\nb: 1\n',
      text: 'a: 1\nb: 1\n',
    },
    {
      condition: 'when a key goes after a block map',
      edits: [
        setAt(readAt('n'), 1),
      ],
      spliced: 'a:\n  c: 1\nn: 1\n',
      text: 'a:\n  c: 1\n',
    },
    {
      condition: 'when the removed pair is absent',
      edits: [
        {
          kind: EditKind.Remove,
          path: readAt('z'),
        },
      ],
      spliced: undefined,
      text: 'a: 1\n',
    },
    {
      condition: 'when the removed item is absent',
      edits: [
        removeAt(readAt('l'), 3),
      ],
      spliced: undefined,
      text: 'l:\n  - a\n',
    },
    {
      condition: 'when a list item is set by its value',
      edits: [
        setAt(
          [
            ...readAt('l'),
            {
              i: 'a',
            },
          ],
          'b',
        ),
      ],
      spliced: undefined,
      text: 'l:\n  - a\n',
    },
  ])("should splice the edits by the nodes' ranges $condition", ({ edits, spliced, text }) => {
    // Act
    const answer = spliceAll(yamlText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});

describe("the YAML text adapter on the review's root files", () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when the last item of a block list goes, leaving [] (#6)',
      edits: [
        removeAt(readAt('l'), 0),
      ],
      spliced: 'l: []\nb: 1\n',
      text: 'l:\n  - a\nb: 1\n',
    },
    {
      condition: 'when an item goes and the comments of the others stay',
      edits: [
        removeAt(readAt('l'), 1),
      ],
      spliced: 'l:\n  - a # ours\n  # note\n',
      text: 'l:\n  - a # ours\n  # note\n  - b\n',
    },
    {
      condition: 'when a key goes into a file of comments alone (#11)',
      edits: [
        setAt(readAt('a'), 1),
        setAt(readAt('b'), 2),
      ],
      spliced: '# nothing yet\na: 1\nb: 2\n',
      text: '# nothing yet\n',
    },
    {
      condition: 'when the only item of a list readAt the top goes',
      edits: [
        removeAt([], 0),
      ],
      spliced: undefined,
      text: '- a\n',
    },
  ])('should splice the edits $condition', ({ edits, spliced, text }) => {
    // Act
    const answer = spliceAll(yamlText, {
      edits,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });

  it('should write a tree in its own key order whatever its keys look like', () => {
    // Act
    const rendered = yamlText.render(
      new Map<string, YamlValue>([
        [
          'b',
          1,
        ],
        [
          '404',
          'x',
        ],
      ]),
    );

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Rendered,
      text: 'b: 1\n"404": x\n',
    });
  });

  it('should write each tagged leaf as its value when tags sit in a list and a map', () => {
    // Act
    const rendered = yamlText.render(
      new Map<string, YamlValue>([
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
            value: new Map([
              [
                'c',
                1,
              ],
            ]),
          },
        ],
      ]),
    );

    // Assert
    expect(rendered).toStrictEqual({
      status: RenderStatus.Rendered,
      text: 'a:\n  - x\nb:\n  c: 1\n',
    });
  });
});

describe('yamlText.spliceEdit', () => {
  it.each<{
    readonly condition: string;
    readonly edit: Edit;
    readonly spliced: EditSpliced;
    readonly text: string;
  }>([
    {
      condition: 'when a key goes after a last line that holds no end of line',
      edit: setAt(readAt('b'), 2),
      spliced: buildSpliced('a: 1\nb: 2\n', [
        {
          end: 4,
          start: 4,
          text: '\nb: 2\n',
        },
      ]),
      text: 'a: 1',
    },
    {
      condition: 'when an item goes before a last line that holds no end of line',
      edit: insertAt(readAt('l'), 1, 'c'),
      spliced: buildSpliced('l:\n  - a\n  - c\nb: 1', [
        {
          end: 9,
          start: 9,
          text: '  - c\n',
        },
      ]),
      text: 'l:\n  - a\nb: 1',
    },
    {
      condition: 'when a key goes into an empty text',
      edit: setAt(readAt('a'), 1),
      spliced: buildSpliced('a: 1\n', [
        {
          end: 0,
          start: 0,
          text: 'a: 1\n',
        },
      ]),
      text: '',
    },
    {
      condition: 'when an empty map goes in as a new key',
      edit: setAt(readAt('n'), new Map()),
      spliced: buildSpliced('c: 2\nn: {}\n', [
        {
          end: 5,
          start: 5,
          text: 'n: {}\n',
        },
      ]),
      text: 'c: 2\n',
    },
    {
      condition: 'when a key without a value goes',
      edit: removeKeyAt(readAt('a')),
      spliced: buildSpliced('b: 1\n', [
        {
          end: 4,
          start: 0,
          text: '',
        },
      ]),
      text: '? a\nb: 1\n',
    },
    {
      condition: 'when a key written over two lines goes',
      edit: removeKeyAt(readAt('a\nb')),
      spliced: buildSpliced('c: 1\n', [
        {
          end: 13,
          start: 0,
          text: '',
        },
      ]),
      text: '? |-\n  a\n  b\nc: 1\n',
    },
    {
      condition: 'when the path runs on past an alias',
      edit: setAt(readAt('l', 'level', 'x'), 1),
      spliced: FileText.notSpliced,
      text: 'd: &d\n  level: loose\nl: *d\n',
    },
    {
      condition: 'when an item goes after the only item',
      edit: insertAt(readAt('l'), 1, 'b'),
      spliced: buildSpliced('l:\n  - a\n  - b\n', [
        {
          end: 9,
          start: 9,
          text: '  - b\n',
        },
      ]),
      text: 'l:\n  - a\n',
    },
    {
      condition: 'when a map of three keys goes in as an item',
      edit: insertAt(
        readAt('l'),
        1,
        new Map([
          [
            'a',
            1,
          ],
          [
            'b',
            2,
          ],
          [
            'c',
            3,
          ],
        ]),
      ),
      spliced: buildSpliced('l:\n  - x\n  - a: 1\n    b: 2\n    c: 3\n', [
        {
          end: 9,
          start: 9,
          text: '  - a: 1\n    b: 2\n    c: 3\n',
        },
      ]),
      text: 'l:\n  - x\n',
    },
    {
      condition: 'when a key goes under a scalar',
      edit: setAt(readAt('a', 'b'), 1),
      spliced: FileText.notSpliced,
      text: 'a: 1\n',
    },
    {
      condition: 'when a keyed item is looked for in a map',
      edit: setAt(
        [
          ...readAt('f'),
          {
            f: 'n',
            v: 'm',
          },
        ],
        1,
      ),
      spliced: FileText.notSpliced,
      text: 'f:\n  n: m\n',
    },
    {
      condition: 'when a keyed item is looked for in a scalar',
      edit: setAt(
        [
          ...readAt('f'),
          {
            f: 'n',
            v: 'm',
          },
          ...readAt('s'),
        ],
        1,
      ),
      spliced: FileText.notSpliced,
      text: 'f: 1\n',
    },
    {
      condition: 'when the removed pair lies under an absent key',
      edit: removeKeyAt(readAt('z', 'y')),
      spliced: FileText.notSpliced,
      text: 'a: 1\n',
    },
    {
      condition: 'when a keyed item is removed as a key',
      edit: removeKeyAt([
        ...readAt('f'),
        {
          f: 'n',
          v: 'm',
        },
      ]),
      spliced: FileText.notSpliced,
      text: 'f:\n  - n: m\n',
    },
    {
      condition: 'when an item goes into a list under an absent key',
      edit: insertAt(readAt('z', 'y'), 0, 'x'),
      spliced: FileText.notSpliced,
      text: 'a: 1\n',
    },
    {
      condition: 'when an item goes from a list under an absent key',
      edit: removeAt(readAt('z', 'y'), 0),
      spliced: FileText.notSpliced,
      text: 'a: 1\n',
    },
    {
      condition: 'when an item goes into a list one of whose items holds an anchor',
      edit: insertAt(readAt('l'), 0, 'x'),
      spliced: FileText.notSpliced,
      text: 'l:\n  - &x a\n  - b\n',
    },
    {
      condition: 'when the whole document, a scalar, is set',
      edit: setAt([], 2),
      spliced: FileText.notSpliced,
      text: '1\n',
    },
    {
      condition: 'when the text holds an error after the edited key',
      edit: setAt(readAt('a'), 2),
      spliced: FileText.notSpliced,
      text: 'a: 1\nb: [\n',
    },
  ])('should splice the edit $condition', ({ edit, spliced, text }) => {
    // Act
    const answer = yamlText.spliceEdit({
      edit,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});
