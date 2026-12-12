import babel from '@rolldown/plugin-babel';
import { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/react-dom/index.ts',
  ],
  // Why: one file per module, laid out as src is,
  // so the framework-free entry loads no module of the framework's,
  // and each published path maps back to its source.
  unbundle: true,
  format: 'esm',
  platform: 'neutral',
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
  // Why: a stylesheet ships as written, its @import, @theme and @utility
  // for the consumer's own build.
  copy: [
    {
      from: 'src/**/*.css',
      to: 'dist',
      flatten: false,
    },
  ],
});
