import { describe, expect, it } from 'bun:test';

import { createTerrazzoConfig } from '../index.ts';
import { buildConfig } from './terrazzo.fixtures.ts';

const files = await buildConfig(
  createTerrazzoConfig({
    constantsDir: 'constants/',
    outDir: new URL('file:///kit/'),
    tailwindDir: 'tailwind/',
    themeDir: 'theme/',
  }),
);

describe('createTerrazzoConfig', () => {
  it('should write the theme, Tailwind theme and token constants of the design tokens into their folders', () => {
    // Act
    const fileNames = [
      ...files.keys(),
    ];

    // Assert
    expect(fileNames).toStrictEqual([
      'theme/theme.gen.css',
      'tailwind/tailwind.gen.css',
      'constants/tokens.gen.ts',
    ]);
  });

  it.each([
    {
      fileName: 'theme/theme.gen.css',
      line: '  --color-text-primary: light-dark(var(--color-neutral-900), var(--color-neutral-50));',
    },
    {
      fileName: 'theme/theme.gen.css',
      line: '  --size-dimension-8: 0.5rem;',
    },
    {
      fileName: 'theme/theme.gen.css',
      line: '  --font-inline-xs--letter-spacing: 0.04em;',
    },
    {
      fileName: 'theme/theme.gen.css',
      line: '  --motion-enter-base--duration: var(--motion-duration-200);',
    },
    {
      fileName: 'theme/theme.gen.css',
      line: '  --font-body-md: var(--font-body-md--font-weight) var(--font-body-md--font-size)/var(--font-body-md--line-height) var(--font-body-md--font-family);',
    },
    {
      fileName: 'tailwind/tailwind.gen.css',
      line: '  --color-text-primary: var(--color-text-primary);',
    },
    {
      fileName: 'tailwind/tailwind.gen.css',
      line: '  --spacing-inset-xs: var(--space-inset-xs);',
    },
    {
      fileName: 'tailwind/tailwind.gen.css',
      line: '  --spacing-control-md: var(--size-control-md);',
    },
    {
      fileName: 'tailwind/tailwind.gen.css',
      line: '  --radius-control-base: var(--radius-control-base);',
    },
    {
      fileName: 'tailwind/tailwind.gen.css',
      line: '  --shadow-surface-overlay: var(--shadow-surface-overlay);',
    },
    {
      fileName: 'tailwind/tailwind.gen.css',
      line: '  --z-index-surface-top: var(--layer-surface-top);',
    },
    {
      fileName: 'tailwind/tailwind.gen.css',
      line: '  --text-body-md: var(--font-body-md--font-size);',
    },
    {
      fileName: 'constants/tokens.gen.ts',
      line: 'export const spacePopupOffset = 8;',
    },
  ])('should write $line in $fileName', ({ fileName, line }) => {
    // Act
    const lines = files.get(fileName)?.split('\n');

    // Assert
    expect(lines).toContain(line);
  });
});
