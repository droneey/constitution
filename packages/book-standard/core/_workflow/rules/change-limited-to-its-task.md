---
level: should
fact-type: activity-changes-artefact
about: {role: activity, concept: change}
with: []
tightens: null
---

Every **change** does what its **task** asks and nothing else. It holds no unrelated **tidying**, reformat or rename, and fixes no problem found outside the **task** on the way.

## Why

A change that also does something else hides its task among lines nobody asked for, so a reviewer misses what it changed and undoing it takes the rest with it.

## Examples

```text title="Avoid"
task: refund a paid order

M orders/refund
M orders/__tests__/refund.test
M users/profile  # a rename outside the task
```

```text title="Prefer"
task: refund a paid order

M orders/refund
M orders/__tests__/refund.test

reported: users/profile names
  its fields unclearly
```
