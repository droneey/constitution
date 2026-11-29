---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: call}
with: []
tightens: null
---

Every caller's spending on **language models** is bounded in **model tokens** per period. A **call** past the bound is refused before it reaches the model.

## Why

A language model is paid for per model token, so one caller, script or loop can otherwise spend the whole program's budget.

## Examples

```pseudo title="Avoid"
function askAssistant(question, caller, context)
  let answer = assistant.answer(question, context)

  call usage.record(caller.id, answer.usage.totalTokens)
  return answer
```

```pseudo title="Prefer"
let callerDailyTokens = 200000

function askAssistant(question, caller, context)
  if usage.countTokensToday(caller.id) >= callerDailyTokens then
    throw new CallerSpendLimitError(caller.id)

  let answer = assistant.answer(question, context)

  call usage.record(caller.id, answer.usage.totalTokens)
  return answer
```
