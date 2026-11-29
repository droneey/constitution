import { describe, expect, it } from 'bun:test';

import { Binding } from '../binding.value-object';

describe('Binding.none', () => {
  it('should bind no rule, link or value', () => {
    // Act
    const { none } = Binding;

    // Assert
    expect(none).toStrictEqual({
      rules: [],
      targetsUnbound: [],
      tightens: [],
      values: [],
    });
  });
});
