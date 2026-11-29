---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: case}
with: []
tightens: null
---

The trace of every failed **case** is kept. `playwright.config` keeps it with `trace: 'retain-on-failure'`.

## Why

Without the trace a failure seen once in CI is reproduced before it can be read, and one that does not recur is never understood; a trace holds each step, the page and the network of the failed run.

## Examples

```ts title="Avoid"
export default defineConfig({
  testDir: './tests/e2e',
  use: { trace: 'on-first-retry' },
});
```

```ts title="Prefer"
export default defineConfig({
  testDir: './tests/e2e',
  use: { trace: 'retain-on-failure' },
});
```
