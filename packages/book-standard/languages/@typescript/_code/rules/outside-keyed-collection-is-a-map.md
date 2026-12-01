---
level: must
fact-type: value-has-type
about:
  role: value
  concept: collection
with: []
tightens: null
---

Every **collection** keyed by **values** from outside the **program** is a `Map`, or an object made by `Object.create(null)`. No **outside input** is merged into a plain object by its own keys.

## Why

A key such as `__proto__` or `constructor` written into a plain object changes the prototype every object shares, and with it the checks and defaults of the whole program.

## Examples

```ts title="Avoid"
const linesBySku: Record<string, ImportedLine[]> = {};
for (const line of importedLines) {
  linesBySku[line.sku] = [...(linesBySku[line.sku] ?? []), line];
}
```

```ts title="Prefer"
const linesBySku = new Map<string, readonly ImportedLine[]>();
for (const line of importedLines) {
  linesBySku.set(line.sku, [...(linesBySku.get(line.sku) ?? []), line]);
}
```
