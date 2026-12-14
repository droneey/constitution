import { describe, expect, it } from 'bun:test';

import { buildFixture, readFailure, readGolden } from '../../__tests__/terrazzo.fixtures.ts';
import { ThemeMode } from '../../constants/index.ts';
import { createThemeCssPlugin } from '../theme-css.plugin.ts';

const FILENAME = 'theme.gen.css';

describe('createThemeCssPlugin', () => {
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
    'should write every token on the root once, a colour by mode in light-dark() and the durations at 0 under reduced motion, as the golden file shows it, when listed $placement',
    async ({ isCssPluginFirst }) => {
      // Act
      const files = await buildFixture(
        'theme.fixtures.resolver.json',
        [
          createThemeCssPlugin({
            filename: FILENAME,
          }),
        ],
        {
          isCssPluginFirst,
        },
      );

      // Assert
      expect(files.get(FILENAME)).toBe(await readGolden('theme.golden.txt'));
    },
  );

  it('should fail naming the token when a non-colour differs by mode', async () => {
    // Act
    const failure = await readFailure(
      buildFixture('weight-by-mode.fixtures.resolver.json', [
        createThemeCssPlugin({
          filename: FILENAME,
        }),
      ]),
    );

    // Assert
    expect(failure).toContain('font.weight.normal');
  });

  it('should fail when the theme modifier gives no dark tokens', async () => {
    // Act
    const failure = await readFailure(
      buildFixture(
        'theme.fixtures.resolver.json',
        [
          createThemeCssPlugin({
            filename: FILENAME,
          }),
        ],
        {
          modes: [
            ThemeMode.Light,
          ],
        },
      ),
    );

    // Assert
    expect(failure).toContain(`"${ThemeMode.Dark}"`);
  });
});
