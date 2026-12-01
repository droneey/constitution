---
level: must
fact-type: failure-carried-by-value
about:
  role: carrier
  concept: reconciliation-plan
with: []
tightens: null
---

Every **reconciliation plan** fails on what the **config file** declares and the **managed world** already holds without the **program**'s **mark of ownership**.

## Why

A reconciliation apply may neither change what it does not own nor create a second one beside it, so a reconciliation plan that passes over it reports the declared state reached while another's resource stands in its place, and only a failure that names it tells its user to adopt it or to declare another.

## Examples

```pseudo title="Avoid"
# sites/domain/plan/services/plan-changes.service
function planRecord(declared, observed)
  if observed is <absent> then
    return create(declared)

  if not containsOwnershipMark(observed) then
    return noChange()  # another's record left standing in its place

  if matches(observed, declared) then
    return noChange()

  return update(observed, declared)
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
