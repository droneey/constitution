import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import { FORMAT_CASES } from '../../../application/contracts/__tests__/format-text.cases.fixtures';
import { runFormatTextSuite } from '../../../application/contracts/__tests__/format-text.suite';
import type { Edit, LeafPath } from '../../../domain/shared/value-objects';
import { EditKind } from '../../../domain/shared/value-objects';
import { createYamlText } from '../yaml-text.adapter';

const yamlText = createYamlText();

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

runFormatTextSuite({
  ...FORMAT_CASES.yaml,
  formatText: yamlText,
  name: 'the YAML text adapter over the yaml package',
});

import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';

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
        setAt(at('l', 'level'), 'strict'),
      ],
      spliced: 'l:\n  level: strict # c\n',
      text: 'l:\n  level: loose # c\n',
    },
    {
      condition: "when a key goes after the map's last pair with its end of line",
      edits: [
        setAt(at('l', 'b'), 1),
      ],
      spliced: 'l:\r\n  a: 0\r\n  b: 1\r\nc: 2\r\n',
      text: 'l:\r\n  a: 0\r\nc: 2\r\n',
    },
    {
      condition: 'when a map goes in as a new key',
      edits: [
        setAt(
          at('n'),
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
        setAt(at('a'), [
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
          path: at('a'),
        },
      ],
      spliced: 'b: 1\n',
      text: 'a:\n  c: 1\nb: 1\n',
    },
    {
      condition: 'when items go first and last and one goes',
      edits: [
        insertAt(at('l'), 0, 'z'),
        removeAt(at('l'), 1),
        insertAt(
          at('l'),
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
            ...at('f'),
            {
              f: 'n',
              v: 'm',
            },
            ...at('s'),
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
        setAt(at('l', 'level'), 'strict'),
      ],
      spliced: undefined,
      text: 'd: &d\n  level: loose\nl: *d\n',
    },
    {
      condition: 'when the scalar holds an anchor',
      edits: [
        setAt(at('a'), 2),
      ],
      spliced: undefined,
      text: 'a: &x 1\n',
    },
    {
      condition: 'when a flow map would change',
      edits: [
        setAt(at('l', 'level'), 'strict'),
      ],
      spliced: undefined,
      text: 'l: {level: loose}\n',
    },
    {
      condition: 'when a key goes into a flow map',
      edits: [
        setAt(at('l', 'b'), 1),
      ],
      spliced: undefined,
      text: 'l: {a: 0}\n',
    },
    {
      condition: 'when an item goes into a flow list',
      edits: [
        insertAt(at('l'), 0, 'x'),
      ],
      spliced: undefined,
      text: 'l: [a]\n',
    },
    {
      condition: 'when the keyed item is absent',
      edits: [
        setAt(
          [
            ...at('f'),
            {
              f: 'n',
              v: 'z',
            },
            ...at('s'),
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
            ...at('f'),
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
        setAt(at('a'), 2),
      ],
      spliced: undefined,
      text: 'a: 1\n---\nb: 2\n',
    },
    {
      condition: 'when the text is no YAML',
      edits: [
        setAt(at('a'), 2),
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
        setAt(at('a'), 'x\ny'),
      ],
      spliced: 'a: |-\n  x\n  y\nb: 1\n',
      text: 'a: 1\nb: 1\n',
    },
    {
      condition: 'when a key goes after a block map',
      edits: [
        setAt(at('n'), 1),
      ],
      spliced: 'a:\n  c: 1\nn: 1\n',
      text: 'a:\n  c: 1\n',
    },
    {
      condition: 'when the removed pair is absent',
      edits: [
        {
          kind: EditKind.Remove,
          path: at('z'),
        },
      ],
      spliced: undefined,
      text: 'a: 1\n',
    },
    {
      condition: 'when the removed item is absent',
      edits: [
        removeAt(at('l'), 3),
      ],
      spliced: undefined,
      text: 'l:\n  - a\n',
    },
    {
      condition: 'when a list item is set by its value',
      edits: [
        setAt(
          [
            ...at('l'),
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
        removeAt(at('l'), 0),
      ],
      spliced: 'l: []\nb: 1\n',
      text: 'l:\n  - a\nb: 1\n',
    },
    {
      condition: 'when an item goes and the comments of the others stay',
      edits: [
        removeAt(at('l'), 1),
      ],
      spliced: 'l:\n  - a # ours\n  # note\n',
      text: 'l:\n  - a # ours\n  # note\n  - b\n',
    },
    {
      condition: 'when a key goes into a file of comments alone (#11)',
      edits: [
        setAt(at('a'), 1),
        setAt(at('b'), 2),
      ],
      spliced: '# nothing yet\na: 1\nb: 2\n',
      text: '# nothing yet\n',
    },
    {
      condition: 'when the only item of a list at the top goes',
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
      isRendered: true,
      text: 'b: 1\n"404": x\n',
    });
  });
});
