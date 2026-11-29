import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit, LeafPath } from '../../../domain/shared/value-objects';
import { EditKind } from '../../../domain/shared/value-objects';
import { spliceAll } from '../../../domain/splice/value-objects/__tests__/splice.fixtures';
import { createTomlText } from '../toml-text.adapter';

const tomlText = createTomlText();

const at = (...keys: readonly string[]): LeafPath =>
  keys.map((k) => ({
    k,
  }));

const setAt = (path: LeafPath, setting: YamlValue): Edit => ({
  kind: EditKind.Set,
  path,
  value: setting,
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

// Why: each row is a root file the review of 2026-11-28 ran in TOML, by its row (editors.md).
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
        setAt(at('tool', 'pytest', 'minversion'), '8'),
      ],
      spliced: '[tool.pytest.ini_options]\naddopts = "-q"\n\n[tool.pytest]\nminversion = "8"\n',
      text: '[tool.pytest.ini_options]\naddopts = "-q"\n',
    },
    {
      condition: 'when a key goes into a table only an array of tables defines (#2)',
      edits: [
        setAt(at('tool', 'uv', 'exclude-newer'), 'x'),
      ],
      spliced: '[[tool.uv.index]]\nname = "a"\n\n[tool.uv]\nexclude-newer = "x"\n',
      text: '[[tool.uv.index]]\nname = "a"\n',
    },
    {
      condition: 'when an item goes and a project item keeps its comment (#5)',
      edits: [
        removeItemAt(at('x'), 1),
      ],
      spliced: 'x = [\n  "build",  # ours\n]\n',
      text: 'x = [\n  "build",  # ours\n  "dist",\n]\n',
    },
    {
      condition: 'when an item goes and the comment line after it stays (#5)',
      edits: [
        removeItemAt(at('x'), 0),
      ],
      spliced: 'x = [\n  # the project\'s own:\n  "build",\n]\n',
      text: 'x = [\n  "dist",\n  # the project\'s own:\n  "build",\n]\n',
    },
    {
      condition: 'when an item goes first on a list of items each on its line',
      edits: [
        insertItemAt(at('x'), 0, 'z'),
      ],
      spliced: 'x = [\n  "z",\n  "dist",\n]\n',
      text: 'x = [\n  "dist",\n]\n',
    },
    {
      condition: 'when the last item of a one-line list without a comma goes',
      edits: [
        removeItemAt(at('x'), 1),
      ],
      spliced: 'x = ["a"]\n',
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
          at('t'),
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
