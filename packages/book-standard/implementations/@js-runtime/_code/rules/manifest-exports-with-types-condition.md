---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: distributed-package}
with: [distribution]
tightens: distributed-package-ships-its-types
---

Every entry of a **distributed package**'s `exports` that a **consumer** imports **code** from carries a `types` condition, first in its object, beside `default`.

## Why

The consumer's compiler finds an entry's types through that condition and takes the first condition that matches, so one placed after `default` is never reached and the consumer's code goes untyped.

## Examples

```json title="Avoid"
{
  "exports": {
    ".": {
      "default": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  }
}
```

```json title="Prefer"
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  }
}
```
