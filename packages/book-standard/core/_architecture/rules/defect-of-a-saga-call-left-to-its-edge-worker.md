---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: defect}
with: []
tightens: null
---

Every **defect** of a **saga's call**, in a **saga** no **durable-execution engine** runs, passes its **reaction** unrecorded.

## Why

A reaction that catches a defect to record it handles a failure it does not understand and claims to know what became of the call.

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
