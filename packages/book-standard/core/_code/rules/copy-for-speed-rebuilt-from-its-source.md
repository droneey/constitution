---
level: must
fact-type: artefact-copies-artefact
about: {role: copy, concept: copy-of-a-fact}
with: []
tightens: null
---

Every **copy of a fact** kept for speed is rebuilt from its **source**.

## Why

A copy kept for speed and changed beside its source drifts from it, and the program is then wrong in one of them — a single source of truth.

## Examples

```pseudo title="Avoid"
function addOrder(summary, order)
  # kept by hand beside the orders
  return summary with { openOrderCount: summary.openOrderCount + 1 }
```

```pseudo title="Prefer"
function rebuildCustomerSummary(customerId, orders)
  return CustomerSummary({
    customerId,
    openOrderCount: count(orders, checkIsOpen),
  })
```
