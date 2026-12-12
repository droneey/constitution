---
level: must
fact-type: function-fails-with-failure
about:
  role: failure
  concept: defect
with: []
tightens: failure-is-expected-or-defect
---

Every **defect** of an **API request** is answered as an internal **error**.

## Why

A defect answered as the caller's failure tells the caller to change a request that was never wrong,
and hides the bug from whoever watches the internal errors.

## Examples

```pseudo title="Avoid"
function answerFailure(error, context)
  if checkIsExpectedFailure(error) then
    return callerFailure(error.code, error.details, context.occurrenceId)

  return callerFailure("request.failed", {}, reportDefect(error))
```

```pseudo title="Prefer"
function answerFailure(error, context)
  if checkIsExpectedFailure(error) then
    return callerFailure(error.code, error.details, context.occurrenceId)

  return internalError({ occurrenceId: reportDefect(error) })
```
