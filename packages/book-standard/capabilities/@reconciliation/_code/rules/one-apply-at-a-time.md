---
level: must
fact-type: code-performs-effect
about: {role: code, concept: reconciliation-apply}
with: []
tightens: null
---

One **reconciliation apply** at a time runs on each **reconciliation target**. A second one waits for the first or is refused.

## Why

Two reconciliation applies made from one observed world each change it as if alone, and the second undoes or doubles the first.

## Examples

```pseudo title="Avoid"
# sites/application/use-cases/commands/apply-plan.use-case
function createApplyPlan({ world })
  return function(input, context)
    call carryOut(input.plan, world, context)
```

```pseudo title="Prefer"
# sites/application/use-cases/commands/apply-plan.use-case
function createApplyPlan({ world, targetLocks })
  return function(input, context)
    let lease = targetLocks.acquire(input.plan.target, context)

    if lease is <absent> then
      throw new TargetBusyError(input.plan.target)

    try
      call carryOut(input.plan, world, lease, context)
    finally
      call targetLocks.release(lease, context)
```
