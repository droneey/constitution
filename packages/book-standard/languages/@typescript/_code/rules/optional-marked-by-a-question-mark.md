---
level: must
fact-type: value-has-type
about: {role: value, concept: value}
with: []
tightens: absence-shown-by-the-type
---

In a **typed file**, every field or **parameter** whose **value** may be left out is marked `?:`. A **type** is `T | undefined` only where a present `undefined` means something.

## Why

A type that spells a field that may be left out as one always present, holding `undefined`, says nothing of which the code may meet, so a check is written for the wrong one.

## Examples

```ts title="Avoid"
export type PlaceOrderInput = {
  readonly cartId: CartId;
  readonly couponCode: CouponCode | undefined;
};
```

```ts title="Prefer"
export type PlaceOrderInput = {
  readonly cartId: CartId;
  readonly couponCode?: CouponCode;
};
```
