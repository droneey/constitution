---
level: must
fact-type: value-has-type
about:
  role: value
  concept: exact-quantity
with: []
tightens: null
---

Every **exact quantity** is an integer of its smallest unit of measure or a decimal **type**, never binary floating point. No **exact quantity** is built from a binary floating-point **value**, such as a decimal made from a float **literal**.

## Why

Binary floating point cannot hold 0.1 exactly, and the error it adds to money is a bug no review sees, kept by a decimal built from it.

## Examples

```pseudo title="Avoid"
type Price = { amount: Float }

let total = 0.1 + 0.2
# 0.30000000000000004
```

```pseudo title="Prefer"
type Price = {
  cents: Int,
  currency: Currency
}

let totalCents = 10 + 20
```
