---
level: must
fact-type: value-has-type
about: {role: type, concept: type}
with: []
tightens: unchecked-type-never-used
---

In a **typed file**, no **code** spells `any` or leaves the compiler to infer it. No annotation, **assertion** or **type** argument spells it, such as `: any`, `as any`, `Record<string, any>` or `Promise<any>`, and no **parameter** is left without a **type** for the compiler to read as `any`.

## Why

An `any` switches the checks off for whatever it touches and spreads to every value derived from it, so one written in a corner reaches code that never named it.

## Examples

```ts title="Avoid"
const convertToCartLine = (row: any): CartLine =>
  CartLine.create({ sku: Sku.create(row.sku), quantity: Quantity.create(row.quantity) });
```

```ts title="Prefer"
const convertToCartLine = (row: CartLineRow): CartLine =>
  CartLine.create({ sku: Sku.create(row.sku), quantity: Quantity.create(row.quantity) });
```
