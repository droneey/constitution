---
level: must
fact-type: code-performs-effect
about:
  role: code
  concept: reconciliation-apply
with: []
tightens: null
---

Every **reconciliation apply** changes and removes only what carries the **program**'s **mark of ownership**. Exempt: what its **user** adopted by an act of its own, such as an import **command**, which then takes the **mark**.

## Why

A program that touches what it did not create destroys what other people and programs rely on.

## Examples

```pseudo title="Avoid"
# sites/domain/plan/services/plan-changes.service
function planRemovals(declared, observed)
  return observed.records
    .filter(record => not declared.containsRecord(record.name))
    .map(destroy)
```

```pseudo title="Prefer"
# sites/domain/plan/services/plan-changes.service
function planRemovals(declared, observed)
  return observed.records
    .filter(record => containsOwnershipMark(record))
    .filter(record => not declared.containsRecord(record.name))
    .map(destroy)
```
