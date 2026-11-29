---
level: must
fact-type: artefact-copies-artefact
about: {role: original, concept: file}
with: [workspace, typescript]
tightens: null
---

Every TypeScript **package** of a **language workspace** whose build no other active **chapter** owns ships the data it reads at run time bundled by `bun build`. It ships what `bun build` writes from the data's single **source**, never the **source** that imports the **file**.

## Why

Bun parses a YAML or JSON file at import and writes its content into the bundle, so the built package runs without the file, while a published source would import a file its consumer never installs.

It states for its own case what file-lives-once-across-units demands in general; that rule lies in `_architecture`, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```json title="Avoid"
{
  "name": "@shop/tax-rates",
  "exports": { ".": "./src/index.ts" },
  "files": ["src", "../shared/tax-rates.yaml"]
}
```

```json title="Prefer"
{
  "name": "@shop/tax-rates",
  "exports": { ".": { "types": "./dist/index.d.ts", "default": "./dist/index.js" } },
  "files": ["dist"],
  "scripts": { "build": "bun build src/index.ts --outdir=dist && tsc --emitDeclarationOnly" }
}
```
