---
level: must
fact-type: value-has-type
about: {role: value, concept: exact-quantity}
with: []
tightens: exact-quantity-carries-its-unit-in-its-type
---

In a **typed file**, every **exact quantity** held as a `bigint` or a `number` is branded by its unit. That unit is its currency or its unit of measure. Exempt: an amount kept in a **value object** beside its unit.

## Why

A bare `bigint` of cents is added to one of another currency, or to a count of grams, and the compiler passes the sum.

## Examples

```ts title="Avoid"
export type Parcel = {
  readonly id: ParcelId;
  readonly weight: number;
};
```

```ts title="Prefer"
export type Grams = number & { readonly [brand]: 'Grams' };

export type Parcel = {
  readonly id: ParcelId;
  readonly weight: Grams;
};
```
