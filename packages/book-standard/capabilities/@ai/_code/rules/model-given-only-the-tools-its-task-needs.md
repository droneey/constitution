---
level: must
fact-type: code-offers-code
about:
  role: offered
  concept: model-tool
with: []
tightens: null
---

Every **model run** is given **model tools** that reach no further than its **model task** needs. Each is as narrow as that task, such as a search over one index, never a query in any language.

## Why

Every model tool a language model holds is one that text it reads can make it call, so the reach of the set it holds is the most an injection can do — least privilege.

## Examples

```pseudo title="Avoid"
let orderStatusRun = startRun({
  task: "answer order status",
  tools: [runSql, fetchUrl, sendEmail],
})
```

```pseudo title="Prefer"
let orderStatusRun = startRun({
  task: "answer order status",
  tools: [findOrderByNumber, trackShipment],
})
```
