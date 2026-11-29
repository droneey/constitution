---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: run}
with: []
tightens: null
---

Every **run** that loads **code** with Lingui's macros, the build and the **specs**, expands them first with Lingui's own transform.

## Why

A macro is no function at run time, so code that reaches a run unexpanded throws there, and a transform borrowed from another tool can stop expanding it without a warning.

## Examples

```ts title="Avoid"
// vite.config.ts
export default defineConfig({
  plugins: [react({ babel: { plugins: ['macros'] } })],
});
```

```ts title="Prefer"
// vitest.config.ts
export default defineConfig({
  plugins: [react({ babel: { plugins: ['@lingui/babel-plugin-lingui-macro'] } })],
});
```
