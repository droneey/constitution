---
level: should
fact-type: comment-explains-code
about: {role: code, concept: declaration}
with: []
tightens: null
---

Every published **declaration**'s **documentation** is **JSDoc**.

## Why

Documentation in any other form is not shown by the editor where the declaration is used.

## Examples

```ts title="Avoid"
// packages/money/src/money.ts
export const Money = {
  // Whether the amount is below zero, as a refund's is.
  checkIsNegative: (money: Money): boolean => money.amount < 0n,
};
```

```ts title="Prefer"
// packages/money/src/money.ts
export const Money = {
  /** Whether the amount is below zero, as a refund's is. */
  checkIsNegative: (money: Money): boolean => money.amount < 0n,
};
```
