---
level: must
fact-type: code-imports-dependency
about: {role: dependency, concept: dependency}
with: []
tightens: dependency-reached-through-its-published-entries
---

Every **package** others import as a **dependency** maps each of its entries in `exports`. Its `package.json` lists every entry there, so no **path** outside those entries can be imported.

## Why

Without the map every file of the package can be imported, so a consumer couples to an internal path that the next release moves — information hiding.

## Examples

```json title="Avoid"
{
  "name": "@shop/money",
  "type": "module",
  "main": "./src/index.ts"
}
```

```json title="Prefer"
{
  "name": "@shop/money",
  "type": "module",
  "exports": {
    ".": "./src/index.ts",
    "./format": "./src/format/index.ts"
  }
}
```
