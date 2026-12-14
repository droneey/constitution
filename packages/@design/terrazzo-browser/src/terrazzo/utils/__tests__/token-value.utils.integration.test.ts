import { describe, expect, it } from 'bun:test';

import { buildFixture, readFailure } from '../../__tests__/terrazzo.fixtures.ts';
import { createThemeCssPlugin } from '../../plugins/index.ts';

describe('transformTokenValue', () => {
  it.each([
    {
      condition: 'a letter spacing',
      resolverFileName: 'rem-spacing.fixtures.resolver.json',
    },
    {
      condition: 'a font size',
      resolverFileName: 'rem-size.fixtures.resolver.json',
    },
  ])('should fail naming the style when $condition is not in px', async ({ resolverFileName }) => {
    // Act
    const failure = await readFailure(buildFixture(resolverFileName, []));

    // Assert
    expect(failure).toContain('font.label.sm');
  });

  it('should write a family that refers to another as its variable', async () => {
    // Act
    const files = await buildFixture('alias-family.fixtures.resolver.json', [
      createThemeCssPlugin({
        filename: 'theme.gen.css',
      }),
    ]);

    // Assert
    expect(files.get('theme.gen.css')).toContain('--font-family-prose: var(--font-family-sans);');
  });

  it('should fail naming the family when the web has no fallback families for it', async () => {
    // Act
    const failure = await readFailure(buildFixture('unknown-family.fixtures.resolver.json', []));

    // Assert
    expect(failure).toContain('font.family.serif');
  });
});
