---
level: must
fact-type: artefact-reaches-artefact
about: {role: reached, concept: prop}
with: []
tightens: dead-code-deleted
---

Every optional **prop** no **call** site passes is deleted, its default written where it was read. Exempt: a **prop** of a **component** a **package** publishes to others.

## Why

An unused option is a branch nobody tests and a prop every reader learns for nothing — you aren't gonna need it.

## Examples

```pseudo title="Avoid"
component PriceTag({ price, size = Medium })
  return Text(formatMoney(price), size: size)

PriceTag(price: line.price)
PriceTag(price: cart.total)  # no call site passes size
```

```pseudo title="Prefer"
component PriceTag({ price })
  return Text(formatMoney(price), size: Medium)

PriceTag(price: line.price)
PriceTag(price: cart.total)
```
