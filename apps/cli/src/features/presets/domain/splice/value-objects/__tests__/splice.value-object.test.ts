import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../../shared/value-objects';
import { EditKind } from '../../../shared/value-objects';
import type { FormatText, Spliced } from '../file-text.value-object';
import { FileText } from '../file-text.value-object';
import { IniText } from '../ini-text.value-object';
import { Splice } from '../splice.value-object';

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

// Why: a format whose splice changes a byte it does not own, as a library's formatting would.
const reformatting: FormatText = {
  ...IniText,
  spliceEdit: ({ text }) =>
    FileText.editSpliced(text.replace('; keep\n', '').replace('1', '2'), [
      {
        end: text.indexOf('1') + 1,
        start: text.indexOf('1'),
      },
    ]),
};

// Why: a format whose splice gives a text it cannot read back.
const breaking: FormatText = {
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
        isSpliced: true,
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
      format: reformatting,
      spliced: {
        isSpliced: false,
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
        isSpliced: false,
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
        isSpliced: false,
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
      format: breaking,
      spliced: {
        isSpliced: false,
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
        isSpliced: false,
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
      const kept = Splice.checkKeepsOutside('ab_y_cd', after, [
        {
          end: 3,
          start: 2,
        },
        {
          end: 5,
          start: 4,
        },
      ]);

      // Assert
      expect(kept).toBe(isKept);
    },
  );
});
