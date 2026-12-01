---
level: must
fact-type: value-compared-by-value
about:
  role: value
  concept: invariant-value
with: []
tightens: null
---

Every **invariant value** is compared by its data, never by an identity.

## Why

A value compared by its identity counts two equal values as two, so a lookup, a set or a check of equality misses the value it already holds.

## Examples

```pseudo title="Avoid"
let price = Money.create({ cents: 1200, currency: EUR })
let paid = Money.create({ cents: 1200, currency: EUR })

if checkIsSameReference(price, paid) then
  markPaid(invoice)
```

```pseudo title="Prefer"
let price = Money.create({ cents: 1200, currency: EUR })
let paid = Money.create({ cents: 1200, currency: EUR })

if Money.equals(price, paid) then
  markPaid(invoice)
```
