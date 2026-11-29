---
level: should
fact-type: occurrence-has-measure
about: {role: occurrence, concept: work-item}
with: []
tightens: null
---

Every kind of **work item** the **program**'s **users** depend on has a **service level objective**.

## Why

Without a target and its window nobody knows how much failure users can bear, so shipping and fixing are weighed by guess, and no alert can tell a budget burning from a passing blip.

## Examples

```text title="Avoid"
work item    check-out
objective    none
```

```text title="Prefer"
work item    check-out
objective    99.5% of check-outs answered
             without a failure, within 2 s
window       28 days
```
