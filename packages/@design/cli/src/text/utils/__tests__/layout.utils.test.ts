import { describe, expect, it } from 'bun:test';

import { computeShare, measureWidth, padTo } from '../layout.utils';

describe('measureWidth', () => {
  it('should count a wide character as two cells and a colour code as none', () => {
    // Arrange
    // biome-ignore lint/security/noSecrets: the escape codes of a terminal's colours, no secret
    const text = '\u001B[31m日本\u001B[39m';

    // Act
    const width = measureWidth(text);

    // Assert
    expect(width).toBe(4);
  });
});

describe('padTo', () => {
  it('should leave a text wider than its column as it is', () => {
    // Arrange
    const input = {
      text: 'abcdef',
      width: 3,
    };

    // Act
    const paddedText = padTo(input);

    // Assert
    expect(paddedText).toBe('abcdef');
  });
});

describe('computeShare', () => {
  it.each([
    {
      done: 0,
      total: 0,
      filledCells: 0,
      percent: 0,
    },
    {
      done: 1,
      total: 3,
      filledCells: 7,
      percent: 33,
    },
    {
      done: 5,
      total: 4,
      filledCells: 20,
      percent: 100,
    },
    {
      done: -1,
      total: 4,
      filledCells: 0,
      percent: 0,
    },
  ])(
    'should fill $filledCells cells and give $percent% for $done of $total',
    ({ done, filledCells, percent, total }) => {
      // Act
      const share = computeShare({
        done,
        total,
      });

      // Assert
      expect(share).toStrictEqual({
        filledCells,
        percent,
      });
    },
  );
});
