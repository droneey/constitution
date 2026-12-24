import { describe, expect, it } from 'bun:test';

import { buildFixture, readFailure, readGolden } from '../../__tests__/terrazzo.fixtures.ts';
import { createTerminalThemePlugin } from '../terminal-theme.plugin.ts';

const FILENAME = 'theme.gen.ts';

const buildTheme = async (extraTokensFile?: string): Promise<ReadonlyMap<string, string>> =>
  buildFixture(
    [
      createTerminalThemePlugin({
        filename: FILENAME,
      }),
    ],
    extraTokensFile,
  );

describe('createTerminalThemePlugin', () => {
  it("should write each mode's accent roles of text as steps, the scale and the opaque roles of text in hex, the other roles and a translucent one left out, and the durations, insets and gaps as numbers, as the golden file shows it", async () => {
    // Act
    const files = await buildTheme();

    // Assert
    expect(files.get(FILENAME)).toBe(await readGolden('theme.golden.txt'));
  });

  it.each([
    {
      condition: 'a colour of the scale holds no hex',
      extraTokensFile: 'hexless-colour.fixtures.tokens.json',
      tokenId: 'color.brand.700',
    },
    {
      condition: 'an inset holds no amount',
      extraTokensFile: 'amountless-spacing.fixtures.tokens.json',
      tokenId: 'space.inset.ratio',
    },
  ])('should fail naming the token when $condition', async ({ extraTokensFile, tokenId }) => {
    // Act
    const failure = await readFailure(buildTheme(extraTokensFile));

    // Assert
    expect(failure).toContain(tokenId);
  });
});
