import { defineConfig } from '@terrazzo/cli';
import type { ConfigInit } from '@terrazzo/parser';
import createCssPlugin from '@terrazzo/plugin-css';

import { THEME_MODIFIER, ThemeMode } from './constants/index.ts';
import type { TailwindThemeMap } from './plugins/index.ts';
import {
  createTailwindThemePlugin,
  createThemeCssPlugin,
  createTokenConstantsPlugin,
} from './plugins/index.ts';
import { joinSubValueName, transformTokenValue } from './utils/index.ts';

interface OutputFolders {
  readonly constantsDir: string;
  readonly tailwindDir: string;
  readonly themeDir: string;
}

const TAILWIND_THEME = {
  color: 'color.**',
  spacing: [
    'space.**',
    'size.**',
  ],
  radius: 'radius.**',
  shadow: 'shadow.**',
  'z-index': 'layer.**',
  text: 'font.**',
} as const satisfies TailwindThemeMap;

// Why: a prop or a script that takes a number of pixels reads no CSS variable.
const TOKEN_CONSTANT_IDS = [
  'space.popup.offset',
  'space.gap.lg',
  'space.inset.lg',
] as const;

const createTerrazzoConfig = ({ constantsDir, tailwindDir, themeDir }: OutputFolders): ConfigInit =>
  defineConfig({
    tokens: [
      import.meta.resolve('@droneey/design-tokens/tokens/design.resolver.json'),
    ],
    // Stryker disable next-line StringLiteral: the folder only places the files on disk, which the specs read from memory
    outDir: './',
    plugins: [
      createCssPlugin({
        skipBuild: true,
        transform: transformTokenValue,
        subValueVariableName: joinSubValueName,
        permutations: Object.values(ThemeMode).map((mode) => ({
          input: {
            [THEME_MODIFIER]: mode,
          },
          // Why: `skipBuild` writes no file of plugin-css's own, so its contents pass through.
          prepare: String,
        })),
      }),
      createThemeCssPlugin({
        filename: `${themeDir}theme.gen.css`,
      }),
      createTailwindThemePlugin({
        filename: `${tailwindDir}tailwind.gen.css`,
        theme: TAILWIND_THEME,
      }),
      createTokenConstantsPlugin({
        filename: `${constantsDir}tokens.gen.ts`,
        ids: TOKEN_CONSTANT_IDS,
      }),
    ],
  });

export { createTerrazzoConfig };
