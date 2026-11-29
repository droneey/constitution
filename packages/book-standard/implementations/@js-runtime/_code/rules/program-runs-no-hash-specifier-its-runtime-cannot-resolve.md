---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: program}
with: []
tightens: null
---

No **program** runs a `#/` specifier on a runtime that resolves none. Its build bundles or rewrites each first.

## Why

Older releases of the runtimes, still in support, resolve no `#/` specifier, so a program run from its source fails on its first import.

## Examples

```json title="Avoid"
{
  "scripts": {
    "start": "node src/main.ts"
  }
}
```

```json title="Prefer"
{
  "scripts": {
    "build": "esbuild src/main.ts --bundle --platform=node --format=esm --outfile=dist/main.js",
    "start": "node dist/main.js"
  }
}
```
