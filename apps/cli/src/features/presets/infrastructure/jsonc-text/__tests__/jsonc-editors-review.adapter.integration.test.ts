import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit, LeafPath } from '../../../domain/shared/value-objects';
import { EditKind } from '../../../domain/shared/value-objects';
import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';
import { createJsoncText } from '../jsonc-text.adapter';

const jsonText = createJsoncText();

const at = (...keys: readonly string[]): LeafPath =>
  keys.map((k) => ({
    k,
  }));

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

// Why: each row is a root file the review of 2026-11-28 ran in JSON, by its row (editors.md).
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
        setAt(at('extends'), './g.json'),
      ],
      spliced: '{\n  // ours\n  "include": ["src", "tests"],\n  "extends": "./g.json"\n}\n',
      text: '{\n  // ours\n  "include": ["src", "tests"]\n}\n',
    },
    {
      condition: 'when a key goes into a compact package.json (#3)',
      edits: [
        setAt(at('x'), 1),
      ],
      spliced: '{"name":"lens","private":true, "x": 1}',
      text: '{"name":"lens","private":true}',
    },
    {
      condition: 'when a key goes after a last key that holds a comment (#3)',
      edits: [
        setAt(at('b'), true),
      ],
      spliced: '{\n\t"a": 1, // ours\n\t"b": true\n}',
      text: '{\n\t"a": 1 // ours\n}',
    },
    {
      condition: 'when the last key goes and the one before it keeps its comment (#4)',
      edits: [
        removeAt(at('strict')),
      ],
      spliced: '{\n  "target": "ES2022" // keep\n}\n',
      text: '{\n  "target": "ES2022", // keep\n  "strict": true\n}\n',
    },
    {
      condition: 'when a key goes and the comment after its comma stays (#4)',
      edits: [
        removeAt(at('a')),
      ],
      spliced: '{ // about b (ours)\n "b": 2 }',
      text: '{ "a": 1, // about b (ours)\n "b": 2 }',
    },
    {
      condition: 'when a key goes alone on its line before another (#4)',
      edits: [
        removeAt(at('a')),
      ],
      spliced: '{\n  "b": 2\n}',
      text: '{\n  "a": 1,\n  "b": 2\n}',
    },
    {
      condition: 'when an item goes into an empty list',
      edits: [
        insertItemAt(at('l'), 0, 'x'),
      ],
      spliced: '{"l": ["x"]}',
      text: '{"l": []}',
    },
    {
      condition: 'when an item goes before the item at its index, on its own line as they are',
      edits: [
        insertItemAt(at('l'), 0, 'x'),
      ],
      spliced: '{"l": [\n  "x",\n  "y"\n]}',
      text: '{"l": [\n  "y"\n]}',
    },
    {
      condition: 'when an item goes before the item at its index on one line',
      edits: [
        insertItemAt(at('l'), 0, 'x'),
      ],
      spliced: '{"l": ["x", "y"]}',
      text: '{"l": ["y"]}',
    },
    {
      condition: 'when a key goes into an empty map on one line',
      edits: [
        setAt(at('m', 'a'), 1),
      ],
      spliced: '{"m": {\n  "a": 1\n}}',
      text: '{"m": {}}',
    },
    {
      condition: 'when a key goes into an empty map over two lines',
      edits: [
        setAt(at('a'), 1),
      ],
      spliced: '{\n  "a": 1\n}\n',
      text: '{\n}\n',
    },
    {
      condition: 'when a key goes into an empty file (#11)',
      edits: [
        setAt(at('a'), 1),
        setAt(at('b'), 2),
      ],
      spliced: '{\n  "a": 1,\n  "b": 2\n}\n',
      text: '',
    },
    {
      condition: 'when the last item goes and a comment before it stays',
      edits: [
        removeItemAt(at('l'), 1),
      ],
      spliced: '{"l": [1 /* x */ ]}',
      text: '{"l": [1, /* x */ 2]}',
    },
    {
      condition: 'when a key goes after a trailing comma',
      edits: [
        setAt(at('b'), 1),
      ],
      spliced: undefined,
      text: '{"a": 1,}',
    },
    {
      condition: 'when a number JSON cannot hold is set',
      edits: [
        setAt(at('a'), Number.NaN),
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
        setAt(at('a'), [
          Number.POSITIVE_INFINITY,
        ]),
      ],
      text: '{"a": 1}',
    },
    {
      condition: 'when a map holding a number JSON cannot hold is set',
      edits: [
        setAt(
          at('a'),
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
        setAt(at('m', 'a'), 1),
      ],
      text: '{"m": { /* x */ }}',
    },
    {
      condition: 'when an item JSON cannot hold goes into a list',
      edits: [
        insertItemAt(at('l'), 0, Number.NaN),
      ],
      text: '{"l": [1]}',
    },
    {
      condition: 'when the last key that goes holds a comment in its own span',
      edits: [
        removeAt(at('b')),
      ],
      text: '{"a": 1, "b": /* c */ 2}',
    },
    {
      condition: 'when an empty file takes a number JSON cannot hold',
      edits: [
        setAt(at('a'), Number.NaN),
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
