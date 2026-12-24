import { describe, expect, it } from 'bun:test';

import { checkIsOnAccentScale } from '../token-id.utils.ts';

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
