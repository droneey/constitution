---
level: must
fact-type: code-lies-in-code
about: {role: whole, concept: literal}
with: []
tightens: null
---

An `as const` **literal** holds no logic. It holds only **values** written out and **names**: a **function**, a **call** or any other expression that computes is defined outside it and named inside.

## Why

Stryker skips the whole of an `as` expression, so logic inside one is never mutated and passes the gate unmeasured.

## Examples

```ts title="Avoid"
export const shippingRates = {
  standard: 499,
  express: Math.round(499 * 1.8),
  checkIsFree: (total: number) => total >= 5000,
} as const;
```

```ts title="Prefer"
const checkHasFreeShipping = (totalCents: number): boolean => totalCents >= freeShippingFromCents;

export const shippingRates = {
  standardCents: 499,
  expressCents: 899,
  checkIsFree: checkHasFreeShipping,
} as const;
```
