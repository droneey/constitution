import { describe, expect, it } from 'bun:test';

import { buildFixture, readFailure } from '../../__tests__/terrazzo.fixtures.ts';
import { createThemeCssPlugin } from '../../plugins/index.ts';

describe('transformTokenValue', () => {
  it.each([
    {
      condition: 'a letter spacing is not in px',
      extraTokensFile: 'rem-spacing.fixtures.tokens.json',
      tokenId: 'font.label.sm',
    },
    {
      condition: 'a font size is not in px',
      extraTokensFile: 'rem-size.fixtures.tokens.json',
      tokenId: 'font.label.sm',
    },
    {
      condition: 'the web has no fallback families for a family',
      extraTokensFile: 'unknown-family.fixtures.tokens.json',
      tokenId: 'font.family.serif',
    },
  ])('should fail naming the token when $condition', async ({ extraTokensFile, tokenId }) => {
    // Act
    const failure = await readFailure(
      buildFixture([], {
        extraTokensFile,
      }),
    );

    // Assert
    expect(failure).toContain(tokenId);
  });

  it('should write a family that refers to another as its variable', async () => {
    // Act
    const files = await buildFixture(
      [
        createThemeCssPlugin({
          filename: 'theme.gen.css',
        }),
      ],
      {
        extraTokensFile: 'alias-family.fixtures.tokens.json',
      },
    );

    // Assert
    expect(files.get('theme.gen.css')).toContain('--font-family-prose: var(--font-family-sans);');
  });
});
