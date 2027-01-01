import { describe, expect, it } from 'bun:test';

import type { Edit, LeafPath } from '../../../shared/value-objects';
import { setAt } from '../../../shared/value-objects/__tests__/edit.fixtures';
import { readAt } from '../../../shared/value-objects/__tests__/leaf-path.fixtures';
import { readTree } from '../../../shared/value-objects/__tests__/tree.fixtures';
import { SpliceStatus } from '..';
import type { FormatText, Span } from '../file-text.value-object';
import { FileText } from '../file-text.value-object';
import { IniText } from '../ini-text.value-object';
import { Splice } from '../splice.value-object';

const TEXT = '[s]\na = 1\n; keep\nb = 1\n';

const setA = setAt(readAt('s', 'a'), 2);

const setB = setAt(readAt('s', 'b'), 3);

const span = (start: number, end: number): Span => ({
  end,
  start,
});

const twoSpans = [
  span(2, 3),
  span(4, 5),
];

const formatChangingUnownedBytes: FormatText = {
  ...IniText,
  spliceEdit: () =>
    FileText.createSpliced('[s]\na = 2\nb = 1\n', [
      span(TEXT.indexOf('1'), TEXT.indexOf('1') + 1),
    ]),
};

const formatGivingUnreadableText: FormatText = {
  ...IniText,
  parse: () => FileText.unparsed,
};

describe('Splice.run', () => {
  it('should splice the edits when each keeps every byte it does not own', () => {
    // Act
    const answer = Splice.run(IniText, {
      edits: [
        setA,
        setB,
      ],
      target: readTree('{s: {a: 2, b: 3}}'),
      text: TEXT,
    });

    // Assert
    expect(answer).toStrictEqual({
      status: SpliceStatus.Spliced,
      text: '[s]\na = 2\n; keep\nb = 3\n',
    });
  });

  it.each<{
    readonly condition: string;
    readonly edits: readonly Edit[];
    readonly format?: FormatText;
    readonly leaf: LeafPath;
    readonly target: string;
  }>([
    {
      condition: 'when an edit changes a byte it does not own, naming its leaf',
      edits: [
        setA,
      ],
      format: formatChangingUnownedBytes,
      leaf: readAt('s', 'a'),
      target: '{s: {a: 2, b: 1}}',
    },
    {
      condition: 'when the text reads otherwise than the target, naming the leaf that differs',
      edits: [
        setA,
        setB,
      ],
      leaf: readAt('s', 'b'),
      target: '{s: {a: 2, b: 4}}',
    },
    {
      condition: 'when the text reads as no leaf of the edits differs yet the tree does',
      edits: [
        setA,
      ],
      leaf: readAt('s', 'a'),
      target: '{s: {a: 2, b: 1, c: 5}}',
    },
    {
      condition: 'when the text reads as no tree, naming the first edit though the target lacks it',
      edits: [
        setB,
        setA,
      ],
      format: formatGivingUnreadableText,
      leaf: readAt('s', 'b'),
      target: '{s: {a: 2}}',
    },
    {
      condition: 'when no splice can make the edit',
      edits: [
        setAt([], 1),
      ],
      leaf: [],
      target: '1',
    },
  ])('should refuse the edits $condition', ({ edits, format = IniText, leaf, target }) => {
    // Act
    const answer = Splice.run(format, {
      edits,
      target: readTree(target),
      text: TEXT,
    });

    // Assert
    expect(answer).toStrictEqual({
      status: SpliceStatus.Refused,
      leaf,
    });
  });
});

describe('Splice.checkKeepsOutside', () => {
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
      condition: 'when only the owned spans change',
      isKept: true,
      owned: twoSpans,
    },
    {
      after: 'ab__cdX',
      before: 'ab_y_cd',
      condition: 'when a byte after the last span changes',
      isKept: false,
      owned: twoSpans,
    },
    {
      after: 'aX_y_cd',
      before: 'ab_y_cd',
      condition: 'when a byte before the first span changes',
      isKept: false,
      owned: twoSpans,
    },
    {
      after: 'ab_y_c',
      before: 'ab_y_cd',
      condition: 'when the text is shorter than what it keeps',
      isKept: false,
      owned: twoSpans,
    },
    {
      after: 'abXYZcd',
      before: 'ab_y_cd',
      condition: 'when a byte between two spans changes',
      isKept: false,
      owned: twoSpans,
    },
    {
      after: 'XaYbZc',
      before: '_a_b_c',
      condition: 'when three owned spans come out of order',
      isKept: true,
      owned: [
        span(2, 3),
        span(4, 5),
        span(0, 1),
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
        span(0, 1),
        span(2, 3),
      ],
    },
    {
      after: 'abc',
      before: 'a_bc_c',
      condition: 'when a kept piece between two spans overlaps the last one',
      isKept: false,
      owned: [
        span(1, 2),
        span(4, 5),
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
