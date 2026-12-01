---
level: must
fact-type: change-includes-artefact
about:
  role: change
  concept: behaviour-change
with: []
tightens: null
---

Every **case** and every **doctest** ships in the same **change** as the **behaviour** it proves. A **change of behaviour** updates its **spec** in that **change**. Every **bug fix** ships with a **case** that reproduces the bug. Exempt: from the first sentence, a **bug fix** and its **case**.

## Why

A behaviour shipped without its test is a behaviour nobody tests later, and a bug fixed without its own case may not be fixed, and can come back unseen.

## Examples

```text title="Avoid"
#81  Refund part of an order
  M refund-order.use-case
#84  Test partial refunds
  M refund-order.use-case.test
```

```text title="Prefer"
#81  Refund part of an order
  M refund-order.use-case
  M refund-order.use-case.test
```
