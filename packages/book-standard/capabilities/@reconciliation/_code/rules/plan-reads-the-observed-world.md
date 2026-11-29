---
level: must
fact-type: value-derived-from-value
about: {role: derived, concept: reconciliation-plan}
with: []
tightens: null
---

Every **reconciliation plan** compares the **config file** with the **observed world**. It reads the **managed world** when the **reconciliation plan** is made, never only a record of the last **reconciliation run**.

## Why

A reconciliation plan built from a record alone misses what changed outside the program, a change made by hand among them, and the reconciliation apply then overwrites it or fails on it unseen.

## Examples

```pseudo title="Avoid"
# sites/application/use-cases/queries/plan-site.use-case
function createPlanSite({ stateRecords })
  return function(input, context)
    let lastApplied = stateRecords.find(input.config.target, context)

    return planChanges(input.config, lastApplied)
```

```pseudo title="Prefer"
# sites/application/use-cases/queries/plan-site.use-case
function createPlanSite({ world })
  return function(input, context)
    let observed = world.observe(input.config.target, context)

    return planChanges(input.config, observed)
```
