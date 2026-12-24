import { describe, expect, it } from 'bun:test';

import { checkIsThemeHotKey } from '../theme-hot-key.utils';

describe('checkIsThemeHotKey', () => {
  it.each([
    {
      condition: 'Alt, Shift and D are pressed',
      expected: true,
      init: {},
    },
    {
      condition: 'Alt is not pressed',
      expected: false,
      init: {
        altKey: false,
      },
    },
    {
      condition: 'Shift is not pressed',
      expected: false,
      init: {
        shiftKey: false,
      },
    },
    {
      condition: 'another key is pressed',
      expected: false,
      init: {
        code: 'KeyF',
      },
    },
  ])('should be $expected when $condition', ({ expected, init }) => {
    // Arrange
    const event = new KeyboardEvent('keydown', {
      altKey: true,
      code: 'KeyD',
      shiftKey: true,
      ...init,
    });

    // Act
    const isHotKey = checkIsThemeHotKey(event);

    // Assert
    expect(isHotKey).toBe(expected);
  });
});
