---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: exact-quantity
with: []
tightens: null
---

Every **exact quantity** in **machine text** is a decimal or an integer of its smallest unit, never a number with a fractional part that its **format** reads as binary floating point. Exempt: an **exact quantity** whose form an **outside format** fixes.

## Why

A reader that parses the quantity as binary floating point holds something other than what was written before its code can turn it into a decimal, and the error reaches every sum made of it.

## Examples

```text title="Avoid"
{ "sku": "coffee-beans", "weightKg": 0.25, "unitPrice": { "amount": 12.99, "currency": "EUR" } }
```

```text title="Prefer"
{ "sku": "coffee-beans", "weightKg": "0.25", "unitPrice": { "amount": "12.99", "currency": "EUR" } }
```
