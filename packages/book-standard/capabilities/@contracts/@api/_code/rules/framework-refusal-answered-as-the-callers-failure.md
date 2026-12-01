---
level: must
fact-type: failure-carried-by-value
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every refusal the **framework** raises before an **operation** runs is answered as the caller's **failure** of its kind. Such refusals include a refused input and an unknown **operation**.

## Why

A refusal answered as an internal error tells its caller to retry, unchanged, a request it has to fix.

## Examples

```pseudo title="Avoid"
function answerFailure(error, context)
  if checkIsExpectedFailure(error) then
    return callerFailure(error.code, error.details, context.occurrenceId)

  return internalError({ occurrenceId: reportDefect(error) })  # a refused input lands here too
```

```pseudo title="Prefer"
function answerFailure(error, context)
  if checkIsExpectedFailure(error) then
    return callerFailure(error.code, error.details, context.occurrenceId)
  if error is InputRefused then
    return callerFailure("request.invalid-input", { fields: error.fields }, context.occurrenceId)
  if error is UnknownOperation then
    return callerFailure("request.unknown-operation", { name: error.operation }, context.occurrenceId)

  return internalError({ occurrenceId: reportDefect(error) })
```
