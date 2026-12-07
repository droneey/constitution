import { describe, expect, it } from 'bun:test';

import { checkIsThemeHotKey } from '../theme-hot-key.utils';

describe('checkIsThemeHotKey', () => {
  it.each([
    {
      condition: 'Alt, Shift and D are pressed',
      expected: true,
      init: {
        altKey: true,
        code: 'KeyD',
        shiftKey: true,
      },
    },
    {
      condition: 'Alt is not pressed',
      expected: false,
      init: {
        altKey: false,
        code: 'KeyD',
        shiftKey: true,
      },
    },
    {
      condition: 'Shift is not pressed',
      expected: false,
      init: {
        altKey: true,
        code: 'KeyD',
        shiftKey: false,
      },
    },
    {
      condition: 'another key is pressed',
      expected: false,
      init: {
        altKey: true,
        code: 'KeyF',
        shiftKey: true,
      },
    },
  ])('should be $expected when $condition', ({ expected, init }) => {
    // Act
    const isHotKey = checkIsThemeHotKey(new KeyboardEvent('keydown', init));

    // Assert
    expect(isHotKey).toBe(expected);
  });
});
