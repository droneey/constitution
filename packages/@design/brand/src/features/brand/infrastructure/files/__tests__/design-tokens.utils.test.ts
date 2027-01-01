import { join } from 'node:path';

import { expect, it } from 'bun:test';

import { formatDesignTokens } from '../design-tokens.utils';

it('should write a scale as design tokens, in indented JSON ending in a new line', async () => {
  // Act
  const text = formatDesignTokens({
    description: "The accent's scale.",
    steps: [
      {
        colour: {
          chroma: 0.02,
          hex: '#fdf8ec',
          hue: 85,
          lightness: 0.98,
        },
        name: '50',
      },
      {
        colour: {
          chroma: 0.05,
          hex: '#2a1f08',
          hue: 85,
          lightness: 0.24,
        },
        name: '950',
      },
    ],
  });

  // Assert
  expect(text).toBe(await Bun.file(join(import.meta.dir, 'design-tokens.golden.json')).text());
});
