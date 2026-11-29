---
level: must
fact-type: value-holds-value
about: {role: whole, concept: state}
with: []
tightens: null
---

The **state** of every **saga** no **durable-execution engine** runs holds the **phase** of each step and **compensation**, whether its outcome is unknown, the **attempts** made, each with the **kind of outcome** recorded for it, the **time** of the next, and the **saga's deadline**.

## Why

A saga's state that misses the phase, the outcome or the attempts of a step cannot tell which steps landed, which to retry and when, or which to undo — a process manager.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
call charge({ paymentKey: input.chargeKey, amount: input.total }, context)
call sagaTable.update(input.checkoutId, { chargeStatus: "done" }, context)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/entities/checkout-saga.aggregate
type CheckoutSaga = {
  id: CheckoutId,
  reserveStock: StepRecord,
  charge: StepRecord,
  sendReceipt: StepRecord,
  releaseStock: StepRecord,
  deadline: Instant,
  version: AggregateVersion,
}

type StepRecord = {
  phase: Phase,
  isOutcomeUnknown: Boolean,
  attempts: List<Attempt>,
  nextAttemptAt: Instant | <absent>,
}
```
