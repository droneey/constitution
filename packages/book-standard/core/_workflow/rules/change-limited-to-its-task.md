---
level: should
fact-type: activity-changes-artefact
about:
  role: activity
  concept: change
with: []
tightens: null
---

Every **change** does what its **task** asks and nothing else.
A **tidying** the **change of behaviour** needs ships before it, as its own **change**.
Every **problem a change finds outside its task** is reported, never fixed on the way.
Exempt: from the second sentence,
a **tidying** that stays within the **files** the **change of behaviour** touches.

## Why

A change that also does something else hides its task among lines nobody asked for,
so a reviewer misses what it changed, undoing it takes the rest with it,
and a problem fixed silently on the way is never weighed — Beck's tidy first.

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
