import { describe, expect, it } from 'bun:test';

import { checkIsOnAccentScale, readRole, readStep } from '../token-id.utils.ts';

describe('readStep', () => {
  it("should read the step of a scale's token as the last part of its id", () => {
    // Act
    const step = readStep('color.brand.700');

    // Assert
    expect(step).toBe('700');
  });
});

describe('readRole', () => {
  it('should read the role of a token as its id past the prefix', () => {
    // Act
    const role = readRole('color.text.primary', 'color.text.');

    // Assert
    expect(role).toBe('primary');
  });
});

describe('checkIsOnAccentScale', () => {
  it.each([
    {
      condition: 'a step of the accent scale',
      expected: true,
      tokenId: 'color.brand.700',
    },
    {
      condition: 'a colour of another scale',
      expected: false,
      tokenId: 'color.neutral.700',
    },
    {
      condition: 'no token',
      expected: false,
      tokenId: undefined,
    },
  ])('should tell $expected when the id names $condition', ({ expected, tokenId }) => {
    // Act
    const isOnAccentScale = checkIsOnAccentScale(tokenId);

    // Assert
    expect(isOnAccentScale).toBe(expected);
  });
});
