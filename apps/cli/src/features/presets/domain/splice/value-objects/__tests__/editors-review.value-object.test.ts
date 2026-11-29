import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit, LeafPath } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import type { FormatText } from '../file-text.value-object';
import { IniText } from '../ini-text.value-object';
import { LinesText } from '../lines-text.value-object';
import { spliceAll } from './splice.fixtures';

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

// Why: each row is a root file the review of 2026-11-28 ran in a real format, by its row (editors.md).
describe("the editors on the review's root files", () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly format: FormatText;
    readonly spliced: string | undefined;
    readonly text: string;
  }>([
    {
      condition: 'when a preamble key is set and one added (#1)',
      edits: [
        setAt(at('', 'root'), true),
        setAt(at('', 'x'), 1),
      ],
      format: IniText,
      spliced: 'root = true\nx = 1\n\n[*]\nindent_size = 4\n',
      text: 'root = false\n\n[*]\nindent_size = 4\n',
    },
    {
      condition: 'when the preamble goes into a file of sections (#1)',
      edits: [
        setAt(
          at(''),
          new Map([
            [
              'root',
              true,
            ],
          ]),
        ),
      ],
      format: IniText,
      spliced: 'root = true\n\n[*]\nindent_size = 4\n',
      text: '[*]\nindent_size = 4\n',
    },
    {
      condition: 'when a lines file holds the markers of a merge git left (#6)',
      edits: [
        insertItemAt([], 0, 'a'),
      ],
      format: LinesText,
      spliced: undefined,
      text: '<<<<<<< HEAD\nx\n=======\ny\n>>>>>>> b\n',
    },
  ])('should splice the edits $condition', ({ edits, format, spliced, text }) => {
    // Act
    const answer = spliceAll(format, {
      edits,
      text,
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });
});

describe('the editors, refusing what they cannot write', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly format: FormatText;
    readonly text: string;
  }>([
    {
      condition: 'when the line that goes is absent',
      edits: [
        removeItemAt([], 3),
      ],
      format: LinesText,
      text: 'a\n',
    },
  ])('should refuse the edit $condition', ({ edits, format, text }) => {
    // Act
    const answer = spliceAll(format, {
      edits,
      text,
    });

    // Assert
    expect(answer).toBeUndefined();
  });

  it('should take the end of line before a last line that holds none when it goes', () => {
    // Act
    const answer = spliceAll(LinesText, {
      edits: [
        removeItemAt([], 1),
      ],
      text: 'a\nb',
    });

    // Assert
    expect(answer).toBe('a');
  });
});
