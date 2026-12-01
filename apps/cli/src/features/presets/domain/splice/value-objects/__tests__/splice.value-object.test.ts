import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit, LeafPath } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import { SpliceStatus } from '..';
import type { FormatText, Span, Spliced } from '../file-text.value-object';
import { FileText } from '../file-text.value-object';
import { IniText } from '../ini-text.value-object';
import { LinesText } from '../lines-text.value-object';
import { Splice } from '../splice.value-object';
import { spliceAll } from './splice.fixtures';

const setA: Edit = {
  kind: EditKind.Set,
  path: [
    {
      k: 's',
    },
    {
      k: 'a',
    },
  ],
  value: 2,
};

const setB: Edit = {
  kind: EditKind.Set,
  path: [
    {
      k: 's',
    },
    {
      k: 'b',
    },
  ],
  value: 3,
};

const formatChangingUnownedBytes: FormatText = {
  ...IniText,
  spliceEdit: ({ text }) =>
    FileText.editSpliced(text.replace('; keep\n', '').replace('1', '2'), [
      {
        end: text.indexOf('1') + 1,
        start: text.indexOf('1'),
      },
    ]),
};

const formatGivingUnreadableText: FormatText = {
  ...IniText,
  parse: () => FileText.unparsed,
  spliceEdit: ({ text }) =>
    FileText.editSpliced(`${text}}`, [
      {
        end: text.length,
        start: text.length,
      },
    ]),
};

const map = (
  ...entries: readonly (readonly [
    string,
    YamlValue,
  ])[]
): YamlValue =>
  new Map([
    [
      's',
      new Map(entries),
    ],
  ]);

describe('Splice.run', () => {
  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly format: FormatText;
    readonly spliced: Spliced;
    readonly target: YamlValue;
  }>([
    {
      condition: 'when each edit keeps every byte it does not own',
      edits: [
        setA,
        setB,
      ],
      format: IniText,
      spliced: {
        status: SpliceStatus.Spliced,
        text: '[s]\na = 2\n; keep\nb = 3\n',
      },
      target: map(
        [
          'a',
          2,
        ],
        [
          'b',
          3,
        ],
      ),
    },
    {
      condition: 'when an edit changes a byte it does not own, naming its leaf',
      edits: [
        setA,
      ],
      format: formatChangingUnownedBytes,
      spliced: {
        status: SpliceStatus.Refused,
        leaf: setA.path,
      },
      target: map(
        [
          'a',
          2,
        ],
        [
          'b',
          1,
        ],
      ),
    },
    {
      condition: 'when the text reads otherwise than the target, naming the leaf that differs',
      edits: [
        setA,
        setB,
      ],
      format: IniText,
      spliced: {
        status: SpliceStatus.Refused,
        leaf: setB.path,
      },
      target: map(
        [
          'a',
          2,
        ],
        [
          'b',
          4,
        ],
      ),
    },
    {
      condition: 'when the text reads as no leaf of the edits differs yet the tree does',
      edits: [
        setA,
      ],
      format: IniText,
      spliced: {
        status: SpliceStatus.Refused,
        leaf: setA.path,
      },
      target: map(
        [
          'a',
          2,
        ],
        [
          'b',
          1,
        ],
        [
          'c',
          5,
        ],
      ),
    },
    {
      condition: 'when the text reads as no tree, naming the first edit',
      edits: [
        setB,
        setA,
      ],
      format: formatGivingUnreadableText,
      spliced: {
        status: SpliceStatus.Refused,
        leaf: setB.path,
      },
      target: map(
        [
          'a',
          2,
        ],
        [
          'b',
          3,
        ],
      ),
    },
    {
      condition: 'when the text reads as no tree and the first edit is absent from the target',
      edits: [
        setB,
        setA,
      ],
      format: formatGivingUnreadableText,
      spliced: {
        status: SpliceStatus.Refused,
        leaf: setB.path,
      },
      target: map([
        'a',
        2,
      ]),
    },
    {
      condition: 'when no splice can make the edit',
      edits: [
        {
          kind: EditKind.Set,
          path: [],
          value: 1,
        },
      ],
      format: IniText,
      spliced: {
        status: SpliceStatus.Refused,
        leaf: [],
      },
      target: 1,
    },
  ])('should splice the edits $condition', ({ edits, format, spliced, target }) => {
    // Act
    const answer = Splice.run(format, {
      edits,
      target,
      text: '[s]\na = 1\n; keep\nb = 1\n',
    });

    // Assert
    expect(answer).toStrictEqual(spliced);
  });

  it.each<{
    readonly after: string;
    readonly condition: string;
    readonly isKept: boolean;
  }>([
    {
      after: 'abXXyZZcd',
      condition: 'when only the owned spans change',
      isKept: true,
    },
    {
      after: 'ab__cdX',
      condition: 'when a byte after the last span changes',
      isKept: false,
    },
    {
      after: 'aX_y_cd',
      condition: 'when a byte before the first span changes',
      isKept: false,
    },
    {
      after: 'ab_y_c',
      condition: 'when the text is shorter than what it keeps',
      isKept: false,
    },
    {
      after: 'abXYZcd',
      condition: 'when a byte between two spans changes',
      isKept: false,
    },
  ])(
    'should tell whether every byte outside the owned spans stays $condition',
    ({ after, isKept }) => {
      // Act
      const kept = Splice.checkKeepsOutside({
        after,
        before: 'ab_y_cd',
        owned: [
          {
            end: 3,
            start: 2,
          },
          {
            end: 5,
            start: 4,
          },
        ],
      });

      // Assert
      expect(kept).toBe(isKept);
    },
  );

  it.each<{
    readonly after: string;
    readonly before: string;
    readonly condition: string;
    readonly isKept: boolean;
    readonly owned: readonly Span[];
  }>([
    {
      after: 'abXXyZZcd',
      before: 'ab_y_cd',
      condition: 'when the owned spans come out of order',
      isKept: true,
      owned: [
        {
          end: 5,
          start: 4,
        },
        {
          end: 3,
          start: 2,
        },
      ],
    },
    {
      after: 'XaYbZc',
      before: '_a_b_c',
      condition: 'when three owned spans come out of order',
      isKept: true,
      owned: [
        {
          end: 3,
          start: 2,
        },
        {
          end: 5,
          start: 4,
        },
        {
          end: 1,
          start: 0,
        },
      ],
    },
    {
      after: 'ab',
      before: 'ab',
      condition: 'when no span is owned and the text stays',
      isKept: true,
      owned: [],
    },
    {
      after: 'a',
      before: '_a_',
      condition: 'when a kept piece between two spans opens the text',
      isKept: true,
      owned: [
        {
          end: 1,
          start: 0,
        },
        {
          end: 3,
          start: 2,
        },
      ],
    },
    {
      after: 'abc',
      before: 'a_bc_c',
      condition: 'when a kept piece between two spans overlaps the last one',
      isKept: false,
      owned: [
        {
          end: 2,
          start: 1,
        },
        {
          end: 5,
          start: 4,
        },
      ],
    },
  ])(
    'should tell whether every byte outside the owned spans stays $condition',
    ({ after, before, isKept, owned }) => {
      // Act
      const kept = Splice.checkKeepsOutside({
        after,
        before,
        owned,
      });

      // Assert
      expect(kept).toBe(isKept);
    },
  );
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
        setAt(readAt('', 'root'), true),
        setAt(readAt('', 'x'), 1),
      ],
      format: IniText,
      spliced: 'root = true\nx = 1\n\n[*]\nindent_size = 4\n',
      text: 'root = false\n\n[*]\nindent_size = 4\n',
    },
    {
      condition: 'when the preamble goes into a file of sections (#1)',
      edits: [
        setAt(
          readAt(''),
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
