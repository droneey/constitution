---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: further-published-entry}
with: []
tightens: null
---

Every **further published entry** is an `exports` subpath named after what it offers, such as `./testing`.

## Why

A subpath named otherwise gives the consumer a specifier that does not say what it opens.

## Examples

```json title="Avoid"
{
  "exports": {
    ".": "./src/index.ts",
    "./extra": "./src/testing.ts"
  }
}
```

```json title="Prefer"
{
  "exports": {
    ".": "./src/index.ts",
    "./testing": "./src/testing.ts"
  }
}
```
