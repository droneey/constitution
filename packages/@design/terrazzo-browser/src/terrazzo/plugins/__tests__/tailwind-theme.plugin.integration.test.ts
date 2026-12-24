import { describe, expect, it } from 'bun:test';

import { buildFixture, readFailure, readGolden } from '../../__tests__/terrazzo.fixtures.ts';
import { createTailwindThemePlugin } from '../tailwind-theme.plugin.ts';

const FILENAME = 'tailwind.gen.css';

const THEME = {
  color: 'color.**',
  spacing: [
    'spacing.**',
    'size.**',
  ],
  'z-index': 'layer.**',
  text: 'font.**',
} as const;

const buildTailwindTheme = async (
  options: Parameters<typeof buildFixture>[1],
): Promise<ReadonlyMap<string, string>> =>
  buildFixture(
    [
      createTailwindThemePlugin({
        filename: FILENAME,
        theme: THEME,
      }),
    ],
    options,
  );

describe('createTailwindThemePlugin', () => {
  it.each([
    {
      isCssPluginFirst: true,
      placement: 'after plugin-css',
    },
    {
      isCssPluginFirst: false,
      placement: 'before plugin-css',
    },
  ])(
    "should declare a token under its own name, alias any other name, give a style of text Tailwind's parts and its kind's family, and leave out every primitive, as the golden file shows it, when listed $placement",
    async ({ isCssPluginFirst }) => {
      // Act
      const files = await buildTailwindTheme({
        isCssPluginFirst,
      });

      // Assert
      expect(files.get(FILENAME)).toBe(await readGolden('tailwind.golden.txt'));
    },
  );

  it('should fail naming the style when two styles of one kind name different families', async () => {
    // Act
    const failure = await readFailure(
      buildTailwindTheme({
        extraTokensFile: 'mixed-family.fixtures.tokens.json',
      }),
    );

    // Assert
    expect(failure).toContain('font.body.sm');
  });
});
