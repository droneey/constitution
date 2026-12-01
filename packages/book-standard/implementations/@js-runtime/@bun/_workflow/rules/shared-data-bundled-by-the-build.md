---
level: must
fact-type: artefact-copies-artefact
about:
  role: original
  concept: file
with: []
tightens: null
---

Every **program**'s and TypeScript **package**'s build that no other **chapter** owns is `bun build`. It bundles each data **file** it reads at run time from its single **source**.

## Why

A build that resolves otherwise ships code other than what was tested, and a published import of a data file fails for its consumer — Bun bundler.

## Examples

```json title="Avoid"
{
  "name": "@shop/tax-rates",
  "exports": {
    ".": "./src/index.ts"
  },
  "files": [
    "src",
    "../shared/tax-rates.yaml"
  ],
  "scripts": {
    "build": "esbuild src/index.ts --bundle --platform=node --outdir=dist"
  }
}
```

```json title="Prefer"
{
  "name": "@shop/tax-rates",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "files": [
    "dist"
  ],
  "scripts": {
    "build": "bun build src/index.ts --outdir=dist && tsc --emitDeclarationOnly"
  }
}
```
