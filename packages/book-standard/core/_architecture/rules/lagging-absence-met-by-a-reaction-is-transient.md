---
level: must
fact-type: failure-handled-by-code
about: {role: code, concept: reaction}
with: []
tightens: null
---

When a **reaction** meets an **absence** in a **read** that may lag, it takes the **absence** as a **transient failure**, never a **call refusal**. A **saga**'s **reaction** records that **absence** in its **saga** as a **failed attempt**.

## Why

A read that lags may not yet show what an earlier change wrote, so an absence taken as a refusal spends a reaction, or cuts short a saga, that a later attempt would have completed, and one a saga does not record as a failed attempt leaves its state unaware of that attempt, so its limit and its next attempt's time no longer hold.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/send-receipt-for-checkout.use-case
let order = call findOrder({ orderId: event.orderId }, context)

if order is <absent> then
  return call recordReceiptOutcome(event, Outcome.Refused({ code: "order-not-found" }), context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/send-receipt-for-checkout.use-case
let order = call findOrder({ orderId: event.orderId }, context)

if order is <absent> then
  return call recordReceiptOutcome(event, Outcome.FailedAttempt({ isAnswerMissing: false }), context)
```
