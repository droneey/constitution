import { describe, expect, it } from 'bun:test';

import { compareCodePoints } from '../code-points.utils';

describe('compareCodePoints', () => {
  it('should hold two equal texts the same', () => {
    // Arrange
    const text = 'alpha';

    // Act
    const order = compareCodePoints(text, text);

    // Assert
    expect(order).toBe(0);
  });

  it.each<{
    readonly a: string;
    readonly b: string;
    readonly condition: string;
    readonly order: ReturnType<typeof compareCodePoints>;
  }>([
    {
      a: 'alp',
      b: 'alpha',
      condition: 'when the first text is a prefix of the second',
      order: -1,
    },
    {
      a: 'alpha',
      b: 'alp',
      condition: 'when the second text is a prefix of the first',
      order: 1,
    },
    {
      a: 'a\u0000',
      b: 'a',
      condition: 'when the first text goes on past the second with U+0000',
      order: 1,
    },
  ])('should put a prefix before the text it starts: $order $condition', ({ a, b, order }) => {
    // Act
    const actual = compareCodePoints(a, b);

    // Assert
    expect(actual).toBe(order);
  });

  it('should put an upper-case letter before a lower-case one, by code point', () => {
    // Arrange
    const texts = [
      'b',
      'B',
      'a',
    ];

    // Act
    const sorted = [
      ...texts,
    ].sort(compareCodePoints);

    // Assert
    expect(sorted).toStrictEqual([
      'B',
      'a',
      'b',
    ]);
  });

  it('should put a character past U+FFFF after U+FFFD, where UTF-16 units would not', () => {
    // Arrange
    const astral = '\u{1F600}';
    const replacement = '�';

    // Act
    const order = compareCodePoints(astral, replacement);

    // Assert
    expect(order).toBe(1);
  });
});
