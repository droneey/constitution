---
level: must
fact-type: value-has-type
about: {role: value, concept: state}
with: []
tightens: null
---

The **state** of every **saga** no **durable-execution engine** runs is the **state** of an **aggregate** in its **composition module**'s **domain model**.

## Why

A saga's state kept beside its aggregate changes through no transition, so no precondition guards its record and no event of that record makes its next call due — a process manager.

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
