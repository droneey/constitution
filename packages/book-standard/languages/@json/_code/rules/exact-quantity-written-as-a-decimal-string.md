---
level: must
fact-type: value-written-in-format
about: {role: value, concept: exact-quantity}
with: []
tightens: exact-quantity-written-as-a-decimal
---

In JSON that is **machine text**, every **exact quantity** is a decimal **string** or an integer of its smallest unit. It is never a number with a fraction. Exempt: a form an **outside format** or protocol fixes.

## Why

Most JSON parsers read a number as a binary float, so `0.1` arrives as something else before the reader's code can turn it into a decimal — RFC 8259.

## Examples

```json title="Avoid"
{
  "invoiceId": "inv_2207",
  "total": { "amount": 19.99, "currency": "EUR" }
}
```

```json title="Prefer"
{
  "invoiceId": "inv_2207",
  "total": { "amount": "19.99", "currency": "EUR" }
}
```
