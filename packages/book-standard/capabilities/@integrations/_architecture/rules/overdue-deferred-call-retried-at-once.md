---
level: must
fact-type: saga-makes-call-due
about: {role: call, concept: saga-call}
with: []
tightens: null
---

While a **deferred call** whose **outcome notice** is overdue is unsettled, every **command** that records it as a **failed attempt** that spends nothing makes the next **attempt** due at once, the time waited for that notice being that **attempt**'s delay. Exempt: a **command** that records a **deferred call** of a **saga a durable-execution engine runs**.

## Why

A next attempt made due later than the record leaves a gap in which a notice that does come answers a call already settled and is discarded as late, while the wait for the notice is the delay its remote system asked for, so the retry adds none.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function markChargeOverdue(saga, now)
  return makeChargeDue(markChargeUnknown(saga), now + computeBackoff(saga.charge.attempts))  # a gap a late notice falls into
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function markChargeOverdue(saga, now)
  return makeChargeDue(markChargeUnknown(saga), now)
```
