---
level: should
fact-type: activity-examines-occurrence
about: {role: occurrence, concept: call}
with: []
tightens: null
---

Every **model task**'s **calls** in production are sampled and graded or read each period the project sets, **failures**, refusals and outliers first.

## Why

A language model meets inputs no eval foresaw and changes its behaviour on them with no change of code, so a failure nobody samples goes on in production unseen.

## Examples

```pseudo title="Avoid"
on release
  call runEval(triageTicketEval)
```

```pseudo title="Prefer"
on release
  call runEval(triageTicketEval)

every week
  let calls = triageTicketCalls.sample({
    size: 200,
    first: [failures, refusals, outliers],
  })
  call reviewQueue.add(calls)
```
