import babel from '@rolldown/plugin-babel';
import { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/ink/index.ts',
  ],
  // Why: one file per module, laid out as src is,
  // so the framework-free entry loads no module of Ink's or React's,
  // and each published path maps back to its source.
  unbundle: true,
  format: 'esm',
  platform: 'node',
  // Why: the package is an ES module, so its files take .js, as the browser package's do.
  fixedExtension: false,
  dts: true,
  deps: {
    neverBundle: true,
  },
  plugins: [
    babel({
      presets: [
        // Why: a component the Compiler cannot compile fails the build,
        // not ships unmemoized without a word.
        reactCompilerPreset({
          panicThreshold: 'all_errors',
        }),
      ],
    }),
  ],
});
