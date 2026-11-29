---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: package}
with: []
tightens: null
---

Every **package** a bundler builds, as a **program** or inside a consumer's bundle, declares `sideEffects` in its `package.json`. It is `false`, or the **files** that have them, such as CSS **files**, so the bundler drops what a **surface** re-exports and nothing uses.

## Why

A surface re-exports by name more than any one caller uses, so without the declaration the bundler keeps every module a surface reaches, and the bundle ships code nothing runs.

## Examples

```json title="Avoid"
{
  "name": "@shop/ui",
  "type": "module",
  "exports": { ".": "./src/index.ts" }
}
```

```json title="Prefer"
{
  "name": "@shop/ui",
  "type": "module",
  "exports": { ".": "./src/index.ts" },
  "sideEffects": ["**/*.css"]
}
```
