---
level: must
fact-type: book-standard/run-executes-artefact
about:
  role: run
  concept: book-standard/check
with: []
tightens: null
---

The **check** of the docs app type-checks its `vite.config.ts`,
`source.config.ts` and Fumadocs' generated `.source/` with Vite's client types,
and follows none of its imports of sibling packages through `../`.

## Why

Those files sit at the app's root, outside the source folder the book's `include` names,
and Vite's `import.meta.env` and asset imports have no type without `vite/client`.
The packages those files import are checked by their own units, which the app's project references.

## Examples

```json title="Prefer"
{
  "include": [
    "${configDir}/vite.config.ts"
  ]
}
```
