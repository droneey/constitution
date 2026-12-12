---
level: must
fact-type: value-has-type
about:
  role: value
  concept: invariant-value
with: []
tightens: null
---

In a **typed file**, every **invariant value** is a **branded type**.

## Why

A type without its brand takes any value of its shape for one that kept the invariant,
so a value no check saw passes wherever the checked one is expected.

## Examples

```ts title="Avoid"
export type Quantity = number;

export const Quantity = {
  /** @throws {InvalidQuantityError} when the value is no positive whole number */
  create: (value: number): Quantity => {
    if (!Number.isSafeInteger(value) || value < 1) {
      throw new InvalidQuantityError(value);
    }
    return value;
  },
};
```

```ts title="Prefer"
export type Quantity = number & { readonly [brand]: 'Quantity' };

const checkIsQuantity = (value: number): value is Quantity => Number.isSafeInteger(value) && value >= 1;

export const Quantity = {
  /** @throws {InvalidQuantityError} when the value is no positive whole number */
  create: (value: number): Quantity => {
    if (!checkIsQuantity(value)) {
      throw new InvalidQuantityError(value);
    }
    return value;
  },
};
```
