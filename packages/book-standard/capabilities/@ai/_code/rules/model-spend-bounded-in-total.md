---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: call}
with: []
tightens: null
---

All of the **program**'s spending on **language models** is bounded in **model tokens** per period. A **call** past the bound is refused before it reaches the model.

## Why

Bounds per caller add up to no limit when callers are many or new ones appear, so without a total one surge spends past what the program can pay.

## Examples

```pseudo title="Avoid"
let callerDailyTokens = 200000

function askAssistant(question, caller, context)
  if usage.countTokensToday(caller.id) >= callerDailyTokens then
    throw new CallerSpendLimitError(caller.id)

  return assistant.answer(question, context)
```

```pseudo title="Prefer"
let callerDailyTokens = 200000
let programDailyTokens = 50000000

function askAssistant(question, caller, context)
  if usage.countTokensToday(caller.id) >= callerDailyTokens then
    throw new CallerSpendLimitError(caller.id)
  if usage.countTokensTodayInTotal() >= programDailyTokens then
    throw new ProgramSpendLimitError()

  return assistant.answer(question, context)
```
