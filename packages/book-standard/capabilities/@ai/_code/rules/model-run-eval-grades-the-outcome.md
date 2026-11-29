---
level: should
fact-type: eval-measures-model-task
about: {role: eval, concept: eval}
with: []
tightens: null
---

Every **eval** of a **model run** grades the **state** the **run** leaves and the **answer** it gives. It never grades the order of the **run**'s **model tool calls**.

## Why

A fixed sequence of calls fails a right answer reached another way.

## Examples

```pseudo title="Avoid"
evalCase "refunds a damaged item"
  input: request("order 4410 arrived broken")
  grader: (run, workspace) =>
    run.toolCalls.listNames() is ["findOrder", "checkPolicy", "refundOrder"]
```

```pseudo title="Prefer"
evalCase "refunds a damaged item"
  input: request("order 4410 arrived broken")
  grader: (run, workspace) =>
    workspace.refunds.find("4410").amount is 40 EUR
      and run.answer.mentions("refund")
```
