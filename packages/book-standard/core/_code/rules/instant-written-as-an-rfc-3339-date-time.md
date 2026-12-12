---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: instant
with: []
tightens: null
---

Every **instant** in **machine text** is an RFC 3339 date-time with its offset.
Exempt: an **instant** whose form an **outside format** fixes.

## Why

A time written in a form its reader has to guess is read as another moment or rejected — RFC 3339.

## Examples

```text title="Avoid"
{ "orderId": "order-7", "paidAt": "18/10/2026 09:30" }
```

```text title="Prefer"
{ "orderId": "order-7", "paidAt": "2026-10-18T09:30:00Z" }
```
