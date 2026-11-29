---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: saga-step}
with: []
tightens: null
---

While its **edge worker** holds the **event** of a **saga's call** that met a **defect**, in a **saga** no **durable-execution engine** runs, the **saga's step** or **compensation** that **call** makes stays **pending**.

## Why

A defect let pass leaves the step pending and its event held for the operator, who alone can fix what no retry clears.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
function attempt(command, input, context)
  try
    call command(input, context)
    return Outcome.Landed
  catch error
    return Outcome.Refused({ code: "unexpected" })
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
function attempt(command, input, context)
  try
    call command(input, context)
    return Outcome.Landed
  catch error as CardDeclinedError
    return Outcome.Refused({ code: error.code })
  catch error as TransientError
    return Outcome.FailedAttempt({ isAnswerMissing: error is TimeoutError })
```
