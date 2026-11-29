---
level: should
fact-type: occurrence-makes-artefact
about: {role: artefact, concept: program}
with: []
tightens: null
---

Every **program**'s build that no other active **chapter** owns is `bun build`.

## Why

A build that resolves modules otherwise than the runtime ships code that differs from what was run and tested.

## Examples

```json title="Avoid"
{
  "scripts": {
    "build": "esbuild src/main.ts --bundle --platform=node --outfile=dist/main.js"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "build": "bun build src/main.ts --target=bun --outdir=dist"
  }
}
```
