---
level: must
fact-type: occurrence-has-measure
about:
  role: occurrence
  concept: model-run
with: []
tightens: null
---

Every use of a **language model** is bounded in what it may spend. All of the **program**'s spending on **language models**, and every caller's, is bounded in **model tokens** per period, a **call** past either bound refused before it reaches the model. All **text** a caller sends toward a **language model** is refused past a length the project sets, before the **call** is made. Every **language-model call** sets the most **model tokens** its **model output** may take, sized to its **model task**. All context the **program** adds to a **prompt**, the conversation and its **documents** included, is cut to a budget of model tokens the **program** counts. Every **model run** stops at the most steps, **model tool calls**, **model tokens** and elapsed time the project sets for it.

## Why

A language model is paid for per token, and a caller, a loop, a growing conversation or an unbounded output otherwise spends past what the program can pay or passes the model's window and fails — the FinOps practice of per-unit budgets.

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
