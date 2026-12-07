import { describe, expect, it } from 'bun:test';

import { Theme } from '../../constants';
import { AccentGradient } from '../accent-gradient.value-object';

describe('AccentGradient.create', () => {
  it.each([
    {
      lightness: 0.56,
      theme: Theme.Light,
    },
    {
      lightness: 0.74,
      theme: Theme.Dark,
    },
  ])(
    'should run from the first hue to the second at the lightness of the $theme theme',
    ({ lightness, theme }) => {
      // Act
      const gradient = AccentGradient.create(
        {
          from: 85,
          to: 65,
        },
        theme,
      );

      // Assert
      expect(gradient).toStrictEqual({
        end: {
          chroma: 0.2,
          hue: 65,
          lightness,
        },
        start: {
          chroma: 0.2,
          hue: 85,
          lightness,
        },
      });
    },
  );

  it('should draw greys when the accent is neutral', () => {
    // Act
    const gradient = AccentGradient.create(undefined, Theme.Light);

    // Assert
    expect(gradient).toStrictEqual({
      end: {
        chroma: 0,
        hue: 0,
        lightness: 0.56,
      },
      start: {
        chroma: 0,
        hue: 0,
        lightness: 0.56,
      },
    });
  });
});
