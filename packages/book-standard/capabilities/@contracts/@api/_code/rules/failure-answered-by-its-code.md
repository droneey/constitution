---
level: must
fact-type: failure-carried-by-value
about: {role: failure, concept: expected-failure}
with: []
tightens: expected-failure-carries-a-stable-code
---

Every **expected failure** of an **API request** is answered with the **answer** its code maps to, carrying its code and its details.

## Why

A caller with no stable code to branch on parses messages that break when they are reworded.

## Examples

```pseudo title="Avoid"
function answerFailure(error, context)
  if checkIsExpectedFailure(error) then
    return failureAnswer({
      message: error.message,
      occurrenceId: context.occurrenceId,
    })

  return internalError({ occurrenceId: reportDefect(error) })
```

```pseudo title="Prefer"
function answerFailure(error, context)
  if checkIsExpectedFailure(error) then
    return failureAnswer(getAnswerKind(error.code), {
      code: error.code,
      details: error.details,
      occurrenceId: context.occurrenceId,
    })

  return internalError({ occurrenceId: reportDefect(error) })
```
