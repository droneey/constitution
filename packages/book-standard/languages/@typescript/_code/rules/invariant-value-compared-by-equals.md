---
level: must
fact-type: value-compared-by-value
about: {role: value, concept: invariant-value}
with: []
tightens: invariant-value-compared-by-its-data
---

Every **invariant value** that is an object is compared by its **companion**'s `equals`, never by `===`.

## Why

`===` compares two objects by their identity, so two equal values count as two and a check of equality misses the one it already holds.

## Examples

```ts title="Avoid"
export const CartLine = {
  matchesOfferPrice: (line: CartLine, offer: Offer): boolean => line.price === offer.price,
};
```

```ts title="Prefer"
export const CartLine = {
  matchesOfferPrice: (line: CartLine, offer: Offer): boolean => Money.equals(line.price, offer.price),
};
```
