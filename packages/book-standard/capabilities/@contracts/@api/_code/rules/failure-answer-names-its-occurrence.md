---
level: should
fact-type: value-holds-value
about:
  role: whole
  concept: answer
with: []
tightens: null
---

Every **failure** **answer** carries an **identifier** of its **occurrence**,
by which the **program**'s **operators** find what the **program** recorded of it.

## Why

A masked answer otherwise leaves a caller nothing to quote to support,
and support nothing to search for.

## Examples

```text title="Avoid"
{
  "code": "payment.declined",
  "details": { "orderId": "ord-7" }
}
```

```text title="Prefer"
{
  "code": "payment.declined",
  "details": { "orderId": "ord-7" },
  "occurrenceId": "occ_4b1d09e7c2"
}
```
