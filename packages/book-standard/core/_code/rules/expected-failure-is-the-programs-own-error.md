---
level: should
fact-type: failure-carried-by-value
about: {role: failure, concept: expected-failure}
with: []
tightens: null
---

Every **expected failure** is an **error** of the **program**'s own, never one of the **framework** that serves the **program**.

## Why

A caller handed a framework's error has no code of the program's to branch on, and its handling breaks when the framework changes its errors.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/cancel-order.use-case
if order is <absent> then
  throw new HttpNotFoundException("order not found")
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/cancel-order.use-case
if order is <absent> then
  throw new OrderNotFoundError({ orderId: input.orderId })
```
