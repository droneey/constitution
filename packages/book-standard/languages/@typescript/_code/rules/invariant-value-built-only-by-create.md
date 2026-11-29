---
level: must
fact-type: value-built-by-code
about: {role: value, concept: value}
with: []
tightens: invariant-checked-at-construction
---

In a **typed file**, no object **literal** of, and no spread of a **value** of, a **type** with an **invariant** is written outside its **checked constructor**. This holds in **specs** as in production. Exempt: a **value** with a **starting transition**.

## Why

The compiler takes a spread of a branded value for the brand, so a literal or a spread outside the constructor makes a value, or a changed copy, that no check saw, and the brand then vouches for an invariant nobody proved — parse, don't validate.

## Examples

```ts title="Avoid"
// src/features/cart/domain/cart/entities/cart.aggregate.test.ts
const price = Money.create({ amount: 1_999n, currency: Currency.Eur });
const refund: Money = { ...price, amount: -1_999n };  // no check saw it
```

```ts title="Prefer"
// src/features/cart/domain/cart/entities/cart.aggregate.test.ts
const price = Money.create({ amount: 1_999n, currency: Currency.Eur });
const refund = Money.create({ amount: -1_999n, currency: Currency.Eur });
```
