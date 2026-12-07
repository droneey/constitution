import { defineConfig } from '@terrazzo/cli';
import type { ConfigInit } from '@terrazzo/parser';

import { createTerminalThemePlugin } from './plugins/index.ts';

interface OutputFolders {
  readonly constantsDir: string;
}

const createTerrazzoConfig = ({ constantsDir }: OutputFolders): ConfigInit =>
  defineConfig({
    tokens: [
      import.meta.resolve('@droneey/design-tokens/tokens/design.resolver.json'),
    ],
    // Stryker disable next-line StringLiteral: the folder only places the files on disk, which the specs read from memory
    outDir: './',
    plugins: [
      createTerminalThemePlugin({
        filename: `${constantsDir}theme.gen.ts`,
      }),
    ],
  });

export { createTerrazzoConfig };
