---
level: should
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: copy-of-a-fact
with: []
tightens: null
---

Every **copy of a fact** kept for speed is marked as derived from its **source**.

## Why

An unmarked copy is taken for the fact's home and changed there, and the next rebuild from the source undoes the change.

## Examples

```pseudo title="Avoid"
type CustomerSummary = {
  customerId: CustomerId,
  openOrderCount: Count,
  lifetimeSpend: Money
}
```

```pseudo title="Prefer"
# derived from: orders, rebuilt by rebuildCustomerSummary
type CustomerSummary = {
  customerId: CustomerId,
  openOrderCount: Count,
  lifetimeSpend: Money
}
```
