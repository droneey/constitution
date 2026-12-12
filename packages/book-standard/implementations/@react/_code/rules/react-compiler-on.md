---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: component
with: []
tightens: null
---

Every **component** and **React hook** that an artefact runs is compiled by the React Compiler,
by the build of that artefact or, for a published package, before it is published.
Exempt: one the Compiler cannot compile, opted out with `'use no memo'` and a comment that says why.

## Why

A component the Compiler skips is memoised by nobody,
so it renders again with every parent and hands its children new values each time;
a build that does not fail on a skipped one skips it without a word — React Compiler.

## Examples

```ts title="Avoid"
// vite.config.ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
  ],
});
```

```ts title="Prefer"
// vite.config.ts
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset({ panicThreshold: 'all_errors' })] }),
  ],
});
```
