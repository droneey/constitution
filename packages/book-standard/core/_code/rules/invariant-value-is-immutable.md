---
level: must
fact-type: function-changes-runtime-entity
about:
  role: changed
  concept: invariant-value
with: []
tightens: value-immutable-by-default
---

Every **invariant value** is immutable, holding no **state** that changes, in its **language**'s plain immutable record form.

## Why

A value that can change breaks its invariant after its check, and a value in another form than its language's plain immutable record leaves its immutability to the care of each change, one of which breaks it — immutability.

## Examples

```pseudo title="Avoid"
class Money
  cents: Int
  currency: Currency

  function addCents(extraCents: Int)
    this.cents = this.cents + extraCents
```

```pseudo title="Avoid"
class Money
  private cents: Int
  private currency: Currency

  function getCents() -> Int
```

```pseudo title="Prefer"
type Money = readonly {
  cents: Int,
  currency: Currency
}

let total = Money.add(price, shipping)
```
