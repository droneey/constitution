---
level: must
fact-type: value-has-type
about: {role: value, concept: exact-quantity}
with: []
tightens: exact-quantity-never-binary-float
---

No **exact quantity** is a `number` with a fraction. Money and every other **exact quantity** holds its amount as a `bigint`, a `number` that `Number.isSafeInteger` accepts counting its smallest unit, or a **value** of a vetted decimal **library**.

## Why

A JavaScript `number` is binary floating point, where `0.1 + 0.2` is not `0.3`, and past 2^53 it no longer holds every integer, so a total drifts from the sum of its amounts and the books no longer balance.

## Examples

```ts title="Avoid"
export type Money = {
  readonly amount: number;  // 19.99 for 19.99 EUR
  readonly currency: Currency;
} & { readonly [brand]: 'Money' };
```

```ts title="Prefer"
export type Money = {
  readonly amount: bigint;
  readonly currency: Currency;
} & { readonly [brand]: 'Money' };
```
