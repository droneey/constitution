import { describe, expect, it } from 'bun:test';

import { createColorjsColourGamut } from '../colorjs-colour-gamut.adapter';

describe('createColorjsColourGamut', () => {
  it.each([
    {
      chroma: 0.11,
      condition: 'the colour lies in sRGB',
      hex: '#e5bf6d',
      lightness: 0.82,
    },
    {
      chroma: 0.17,
      condition: 'the colour lies past sRGB, as the hand-written gold 600 did',
      hex: '#835c00',
      lightness: 0.5,
    },
    {
      chroma: 0,
      condition: 'the colour is white, which a short hex could spell',
      hex: '#ffffff',
      lightness: 1,
    },
  ])('should map the colour to its sRGB hex when $condition', ({ chroma, hex, lightness }) => {
    // Act
    const mapped = createColorjsColourGamut().mapToHex({
      chroma,
      hue: 85,
      lightness,
    });

    // Assert
    expect(mapped).toBe(hex);
  });
});
