---
level: must
fact-type: book-standard/run-executes-artefact
about:
  role: run
  concept: book-standard/check
with: []
tightens: null
---

The **check** of the docs app type-checks its `vite.config.ts`, `source.config.ts` and Fumadocs' generated `.source/` with Vite's client types, and follows none of its imports of sibling packages through `../`.

## Why

Those files sit at the app's root, outside the source folder the book's `include` names, and Vite's `import.meta.env` and asset imports have no type without `vite/client`. The app reaches `packages/model` and `packages/@design/browser` through their sources, which are their own units' to check.

## Examples

```json title="Prefer"
{
  "include": [
    "${configDir}/vite.config.ts"
  ]
}
```
