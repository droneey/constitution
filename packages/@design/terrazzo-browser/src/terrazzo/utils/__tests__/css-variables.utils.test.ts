import { describe, expect, it } from 'bun:test';

import { joinSubValueName } from '../css-variables.utils.ts';

describe('joinSubValueName', () => {
  it("should name a part of a token's value after the token's variable", () => {
    // Act
    const name = joinSubValueName('--font-inline-xs', 'letter-spacing');

    // Assert
    expect(name).toBe('--font-inline-xs--letter-spacing');
  });
});
