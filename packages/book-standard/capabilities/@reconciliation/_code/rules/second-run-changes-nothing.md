---
level: must
fact-type: code-performs-effect
about: {role: code, concept: reconciliation-apply}
with: []
tightens: null
---

Every second **reconciliation apply** of the same **config file**, on a **managed world** nothing else changed meanwhile, changes nothing. It reports no **change of the managed world**.

## Why

A reconciliation apply that is not idempotent changes the managed world again on every rerun after a failure or on a schedule.

It builds on `operation-idempotent-by-design`.

## Examples

```pseudo title="Avoid"
# sites/domain/plan/services/plan-changes.service
function planRecord(declared, observed)
  if observed is <absent> then
    return create(declared)

  if not containsOwnershipMark(observed) then
    throw new UnownedResourceError(observed.id)

  return update(observed, declared)  # updates it again on every run
```

```pseudo title="Prefer"
# sites/domain/plan/services/plan-changes.service
function planRecord(declared, observed)
  if observed is <absent> then
    return create(declared)

  if not containsOwnershipMark(observed) then
    throw new UnownedResourceError(observed.id)

  if matches(observed, declared) then
    return noChange()

  return update(observed, declared)
```
