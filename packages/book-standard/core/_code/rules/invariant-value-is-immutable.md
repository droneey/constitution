---
level: must
fact-type: function-changes-runtime-entity
about:
  role: changed
  concept: invariant-value
with: []
tightens: value-immutable-by-default
---

Every **invariant value** is immutable, holding no **state** that changes.

## Why

A value that can change breaks its invariant after its check — immutability.

## Examples

```pseudo title="Avoid"
class Money
  cents: Int
  currency: Currency

  function addCents(extraCents: Int)
    this.cents = this.cents + extraCents
```

```pseudo title="Prefer"
type Money = readonly {
  cents: Int,
  currency: Currency
}

let total = Money.add(price, shipping)
```
