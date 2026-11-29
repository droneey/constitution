---
level: must
fact-type: notice-gives-outcome-of-call
about: {role: notice, concept: outcome-notice}
with: []
tightens: null
---

Every **deferred call**'s **outcome notice** is the outcome of its step's or **compensation**'s latest **call** made due, whatever **attempt** it answers.

## Why

Every attempt runs under the step's identifiers, so a notice that comes after its call was taken for unanswered matches the retry as well, and a saga that reads it as the first call's discards a landing as late and retries until the step is spent, though the remote system answered.

## Examples

```pseudo title="Avoid"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeOutcome(saga, outcome)
  if outcome.attempt != saga.charge.attempts then
    return discardAsLate(saga, outcome)  # the retry's own landing thrown away

  return settleCharge(saga, outcome)
```

```pseudo title="Prefer"
# composition/checkout/domain/checkout-saga/transitions/checkout-saga.transitions
function recordChargeOutcome(saga, outcome)
  if saga.charge is settled then
    return discardAsLate(saga, outcome)

  return settleCharge(saga, outcome)
```
