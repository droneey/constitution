---
level: must
fact-type: failure-carried-by-value
about:
  role: failure
  concept: defect
with: []
tightens: failure-shown-as-what-happened-and-what-next
---

Every **defect** of an **API request** reaches its caller masked, with no message, **class**, stack trace or cause of it.

## Why

A defect's message and trace tell an attacker how the program works and which of its parts broke.

## Examples

```text title="Avoid"
{
  "code": "internal",
  "message": "column \"customer_ref\" does not exist",
  "stack": "at OrderQueries.find (orders/infrastructure/store/order.queries:42)",
  "occurrenceId": "occ_7f3a9c2e41"
}
```

```text title="Prefer"
{
  "code": "internal",
  "occurrenceId": "occ_7f3a9c2e41"
}
```
