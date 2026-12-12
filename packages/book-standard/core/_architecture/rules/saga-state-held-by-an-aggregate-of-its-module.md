---
level: must
fact-type: value-has-type
about:
  role: value
  concept: state
with: []
tightens: null
---

Every **saga** keeps its **state** in an **aggregate** of its **composition module**'s
**domain model**, outliving the **program's stop**.
Its **state** holds the **phase** of each step and **compensation**, whether its outcome is unknown,
the **attempts** made, each with its **kind of outcome**, the **time** of the next,
and the **saga's deadline**.
It calls a **saga participant** only from **reactions** to its own **events**,
never from the **command** that starts it, its schedule or its **operator**,
each **reaction** making only the one **call** its **event** made due.
Every transition after which a **call** is to run makes
that **call** due by the **event** it yields.
While it is unfinished, it is moved on a schedule when its next **attempt**'s **time** comes,
and when its **deadline** passes,
but only while its **pivot** has not landed and it is not **cut short**.
Each move is made by a scheduled **delivery unit** of its **composition module**
that calls the **command** recording it.
While it is finished, its schedule's **command** leaves it as it is,
yielding no **event** and raising no **failure**.
While it is **deadline-stopped**, it makes no **planned** step due.
Exempt: from every demand but outliving the **program's stop**,
a **saga a durable-execution engine runs**.

## Why

A saga driven by one long call, kept in memory,
or waiting on a participant's event stops half done with no record of which steps landed,
while one whose aggregate's transitions make each next call due picks up from its saved state at its
next event or tick — a process manager.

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
