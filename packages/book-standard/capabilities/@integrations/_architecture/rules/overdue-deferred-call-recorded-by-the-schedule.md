---
level: must
fact-type: code-calls-code
about: {role: caller, concept: delivery-unit}
with: []
tightens: saga-schedule-records-its-move-through-a-command
---

Every **deferred call** whose **outcome notice** is overdue is recorded as a **failed attempt** by its **saga**'s schedule. While the **call** is unsettled, a scheduled **delivery unit** of the **composition module** calls, at the **time** the **saga**'s **aggregate** holds for that notice, the **command** that records it by a transition and marks its outcome unknown. Exempt: a **deferred call** of a **saga a durable-execution engine runs**.

## Why

A deferred call whose notice never comes leaves its step pending with no answer to wake it.

## Examples

```text title="Avoid"
composition/checkout/presentation/jobs/
└── (none)   a charge whose notice never comes
             stays pending, with nothing to wake it
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function markChargeOverdue(saga, now)
  return makeChargeDue(markChargeUnknown(saga), now)

# composition/checkout/presentation/jobs/record-overdue-charges
schedule("record-overdue-charges", { every: minutes(1), missed: skip, overlapping: skip },
  function(tick, context)
    call recordOverdueCharges({ now: tick }, context))
```
