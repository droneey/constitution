---
level: should
fact-type: run-executes-artefact
about: {role: artefact, concept: case}
with: []
tightens: null
---

Playwright retries no failed **case**. `playwright.config` sets no **retries**, the scaffold's `CI ? 2 : 0` removed, so a **case** that fails once fails the **run**.

## Why

A retry turns a flaky case green and hides the race it found.

## Examples

```ts title="Avoid"
export default defineConfig({
  testDir: './tests/e2e',
  retries: process.env.CI ? 2 : 0,
});
```

```ts title="Prefer"
export default defineConfig({
  testDir: './tests/e2e',
});
```
