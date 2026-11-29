---
level: must
fact-type: artefact-holds-rule
about: {role: holder, concept: compiler}
with: []
tightens: null
---

The **compiler** is the **type** gate, not a bundler or the runtime.

## Why

A bundler strips the types without checking them, so a build can pass with every type wrong.

## Examples

```json title="Avoid"
{
  "scripts": {
    "check:types": "vite build"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "check:types": "tsc --build"
  }
}
```
