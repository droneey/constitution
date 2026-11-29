---
level: should
fact-type: activity-changes-artefact
about: {role: activity, concept: change-request}
with: []
tightens: null
---

Every **change request** is small enough to review in one sitting.

## Why

A reviewer reads a small change closely and skims a large one.

## Examples

```text title="Avoid"
#140  feat: Add refunds, invoices and the new checkout
      94 files changed, +6,210 -1,874
```

```text title="Prefer"
#140  feat: Add refunds for paid orders
      12 files changed, +340 -28
#141  feat: Send an invoice for each refund
      7 files changed, +190 -12
```
