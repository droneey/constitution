---
level: must
fact-type: code-uses-value
about: {role: value, concept: reconciliation-plan}
with: []
tightens: null
---

No **reconciliation plan** is applied once the **config file** or the **managed world** it was made from has changed. The **reconciliation apply** is refused, and asks for a new **reconciliation plan**.

## Why

A reconciliation plan made from a managed world that has since moved changes it as it no longer is and undoes or doubles what moved it, one made from a config file that has since changed carries out what its user no longer declares, and only a new one shows the user what the reconciliation run will now do.

## Examples

```pseudo title="Avoid"
# sites/application/use-cases/commands/apply-plan.use-case
function createApplyPlan({ world })
  return function(input, context)
    for change in input.plan.changes
      call world.carryOut(change, context)
```

```pseudo title="Prefer"
# sites/application/use-cases/commands/apply-plan.use-case
function createApplyPlan({ world, configFiles })
  return function(input, context)
    if configFiles.digest(input.plan.configPath) is not input.plan.configDigest then
      throw new StalePlanError(input.plan.id)

    for change in input.plan.changes
      # Why: the world refuses a change whose resource moved since it was observed
      call world.carryOut(change, { expectedVersion: change.observedVersion }, context)
```
