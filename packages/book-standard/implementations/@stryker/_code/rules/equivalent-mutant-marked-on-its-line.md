---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: suppression-silences-one-finding
---

Every equivalent **mutant** is marked on its line by `// Stryker disable next-line <mutator>`. The **suppression** never names `all`.

## Why

A disable without `next-line` holds to the end of the file, and `all` silences every mutator.

## Examples

```ts title="Avoid"
// Stryker disable all: at maxQuantity both branches return maxQuantity.
export const clampQuantity = (quantity: number): number =>
  quantity >= maxQuantity ? maxQuantity : Math.max(1, quantity);
// Stryker restore all
```

```ts title="Prefer"
export const clampQuantity = (quantity: number): number =>
  // Stryker disable next-line EqualityOperator: at maxQuantity both branches return maxQuantity.
  quantity >= maxQuantity ? maxQuantity : Math.max(1, quantity);
```
