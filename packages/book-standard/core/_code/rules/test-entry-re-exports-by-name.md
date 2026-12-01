---
level: must
fact-type: code-offers-code
about:
  role: offerer
  concept: test-entry
with: []
tightens: null
---

Every **test entry** re-exports by **name** the **fakes** and **fixtures** its **package**'s consumers use in their **test code**.

## Why

A test entry that re-exports a folder whole ships whatever test code lands in it, while one that names each fake and fixture offers only what its consumers test with.

## Examples

```pseudo title="Avoid"
# src/testing
export * from "./__tests__/"
```

```pseudo title="Prefer"
# src/testing
export { PaymentFake } from "./__tests__/payment.fake"
export { createOrder } from "./__tests__/orders.fixtures"
```
