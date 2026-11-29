---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: [distribution]
tightens: integration-is-an-entry-of-its-own
---

Every **integration** of a **distributed package** is an `exports` subpath named after its **framework**.

## Why

An integration in the package's main entry makes every consumer load a framework only some of them use, and a subpath named otherwise does not say which framework it serves.

## Examples

```json title="Avoid"
{
  "exports": {
    ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
    "./hooks": { "types": "./dist/hooks.d.ts", "default": "./dist/hooks.js" }
  }
}
```

```json title="Prefer"
{
  "exports": {
    ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" },
    "./react": { "types": "./dist/react.d.ts", "default": "./dist/react.js" }
  }
}
```
