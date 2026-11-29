---
level: must
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: suppression}
with: []
tightens: suppression-states-its-reason
---

Every **suppression** of an equivalent **mutant** states its **reason** after its colon, as `// Stryker disable next-line <mutator>: <reason>`.

## Why

A reason written anywhere else, such as a comment on the line above, cannot be told from any other comment, so no check finds a mark that has none. Written after the colon, it sits in Stryker's own slot, which Stryker keeps as the reason the mutant was ignored, in place of its default "Ignored using a comment".

## Examples

```ts title="Avoid"
export const clampQuantity = (quantity: number): number =>
  // Stryker disable next-line EqualityOperator
  quantity >= maxQuantity ? maxQuantity : Math.max(1, quantity);
```

```ts title="Prefer"
export const clampQuantity = (quantity: number): number =>
  // Stryker disable next-line EqualityOperator: at maxQuantity both branches return maxQuantity.
  quantity >= maxQuantity ? maxQuantity : Math.max(1, quantity);
```
