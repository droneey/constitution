---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Each **package** is compiled with its own compiler options alone.
A **package** that imports another is checked against the **declarations** of the other's entries,
never against the other's **source** compiled with its own options.

## Why

The compiler applies the options
and the path aliases of the program it checks to every file it compiles,
so an alias of the imported package would resolve into the importer's `src/`,
and an option the importer turns on would fail in a file the importer does not own.

It builds on `unit-checked-by-its-own-tools`.

## Examples

```json title="Avoid"
// apps/shop/tsconfig.json
{
  "compilerOptions": {
    "paths": {
      "@shop/money": ["../../packages/money/src/index.ts"]
    }
  }
}
```

```json title="Prefer"
// packages/money/tsconfig.json
{
  "compilerOptions": {
    "composite": true,
    "outDir": "dist"
  }
}

// apps/shop/tsconfig.json
{
  "references": [{ "path": "../../packages/money" }]
}
```
