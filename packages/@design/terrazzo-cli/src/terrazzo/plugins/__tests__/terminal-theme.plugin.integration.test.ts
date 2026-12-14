import { describe, expect, it } from 'bun:test';

import { buildFixture, readFailure, readGolden } from '../../__tests__/terrazzo.fixtures.ts';
import { createTerminalThemePlugin } from '../terminal-theme.plugin.ts';

const FILENAME = 'theme.gen.ts';

describe('createTerminalThemePlugin', () => {
  it("should write each mode's accent roles of text as steps, the scale and the opaque roles of text in hex, the other roles and a translucent one left out, and the durations, insets and gaps as numbers, as the golden file shows it", async () => {
    // Act
    const files = await buildFixture('theme.fixtures.resolver.json', [
      createTerminalThemePlugin({
        filename: FILENAME,
      }),
    ]);

    // Assert
    expect(files.get(FILENAME)).toBe(await readGolden('theme.golden.txt'));
  });

  it.each([
    {
      condition: 'a colour of the scale holds no hex',
      resolverFileName: 'hexless-colour.fixtures.resolver.json',
      tokenId: 'color.brand.700',
    },
    {
      condition: 'an inset holds no amount',
      resolverFileName: 'amountless-spacing.fixtures.resolver.json',
      tokenId: 'space.inset.ratio',
    },
  ])('should fail naming the token when $condition', async ({ resolverFileName, tokenId }) => {
    // Act
    const failure = await readFailure(
      buildFixture(resolverFileName, [
        createTerminalThemePlugin({
          filename: FILENAME,
        }),
      ]),
    );

    // Assert
    expect(failure).toContain(tokenId);
  });
});
