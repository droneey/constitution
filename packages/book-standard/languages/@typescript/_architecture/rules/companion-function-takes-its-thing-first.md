---
level: should
fact-type: function-takes-parameter
about: {role: function, concept: function}
with: []
tightens: null
---

Every rule a **companion** holds for its **aggregate**, **entity** or **value object** takes that thing as its first **parameter**. Such rules are the thing's **predicates** and **derived values**, and a **value object**'s **operations**.

## Why

A function that takes its thing in another place reads differently at each call, so its reader looks up each signature of the companion before calling it, and a call that hands two values of one type in the wrong order still compiles.

## Examples

```ts title="Avoid"
export const Cart = {
  getQuantity: (sku: Sku, cart: Cart): number =>
    cart.lines.find((line) => line.sku === sku)?.quantity ?? 0,
};
```

```ts title="Prefer"
export const Cart = {
  getQuantity: (cart: Cart, sku: Sku): number =>
    cart.lines.find((line) => line.sku === sku)?.quantity ?? 0,
};
```
