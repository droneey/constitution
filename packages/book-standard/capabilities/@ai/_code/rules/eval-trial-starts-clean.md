---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: run}
with: []
tightens: null
---

Every trial of an **eval** of a **model run**, one **run** of it on one **eval case**, starts from a clean environment.

## Why

A trial that finds what another left behind passes on work it never did.

## Examples

```pseudo title="Avoid"
using workspace = createWorkspace()

for evalCase in refundAgentEval.cases
  let run = runRefundAgent(evalCase.request, workspace)
  call grades.add(evalCase.grader(run, workspace))
```

```pseudo title="Prefer"
for evalCase in refundAgentEval.cases
  using workspace = createWorkspace(evalCase.fixtures)
  let run = runRefundAgent(evalCase.request, workspace)
  call grades.add(evalCase.grader(run, workspace))
```
