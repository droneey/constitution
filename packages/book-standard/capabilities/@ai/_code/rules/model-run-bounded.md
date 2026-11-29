---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: model-run}
with: []
tightens: null
---

Every **model run** stops at the most steps, **model tool calls**, **model tokens** and elapsed time the project sets for it.

## Why

A language model can loop on a model tool for ever, and a run without bounds spends until something outside kills it.

## Examples

```pseudo title="Avoid"
function runRefundAgent(request, tools, context)
  let run = startRun(request, tools)

  while not run.answered
    run = step(run, context)

  return run.answer
```

```pseudo title="Prefer"
let refundRunBounds = {
  maxSteps: 12,
  maxToolCalls: 20,
  maxTokens: 40000,
  maxDuration: 2 minutes,
}

function runRefundAgent(request, tools, context)
  let run = startRun(request, tools)

  while not run.answered
    if run.exceeds(refundRunBounds) then
      throw new RunBoundReachedError(run.id, run.boundReached)
    run = step(run, context)

  return run.answer
```
