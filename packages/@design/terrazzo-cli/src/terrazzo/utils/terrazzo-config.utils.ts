import { defineConfig } from '@terrazzo/cli';

import { createTerminalThemePlugin } from '../plugins/index.ts';

interface OutputFolders {
  readonly constantsDir: string;
  readonly outDir: URL;
}

/**
 * the Terrazzo config that builds the design tokens' terminal theme, its files placed in the
 * folders given, under `outDir`
 */
const createTerrazzoConfig = ({
  constantsDir,
  outDir,
}: OutputFolders): ReturnType<typeof defineConfig> =>
  defineConfig({
    tokens: [
      import.meta.resolve('@droneey/design-tokens/tokens/design.resolver.json'),
    ],
    outDir: outDir.href,
    plugins: [
      createTerminalThemePlugin({
        filename: `${constantsDir}theme.gen.ts`,
      }),
    ],
  });

export { createTerrazzoConfig };
