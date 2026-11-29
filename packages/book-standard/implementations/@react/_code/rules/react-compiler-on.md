---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: component}
with: []
tightens: null
---

Every **component** and **React hook** is compiled by the React Compiler. Exempt: one the Compiler cannot compile, marked `'use no memo'` with a **comment** beside it that says why.

## Why

A component the Compiler skips is memoised by nobody, so it renders again with every render of its parent; `'use no memo'` is the Compiler's documented escape hatch, which React calls temporary (react.dev, `use no memo`).

## Examples

```ts title="Avoid"
// vite.config.ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
});
```

```ts title="Prefer"
// vite.config.ts
import babel from '@rolldown/plugin-babel';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```
