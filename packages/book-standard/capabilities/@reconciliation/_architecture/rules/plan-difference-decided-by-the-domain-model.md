---
level: must
fact-type: code-makes-decision
about: {role: code, concept: use-case}
with: []
tightens: use-case-leaves-decisions-to-the-domain-model
---

Every **reconciliation plan**'s difference is decided by the **domain model**, which the **reconciliation plan**'s **use case** asks. That is the difference between the **config file** and the **observed world**, and the kind of each change.

## Why

A difference computed outside the domain model is proven only against a world read for the spec.

## Examples

```pseudo title="Avoid"
# sites/application/use-cases/queries/plan-site.use-case
function createPlanSite({ world })
  return function(input, context)
    let observed = world.observe(input.config.target, context)

    return input.config.records
      .filter(record => not matches(observed.record(record.name), record))
      .map(record => observed.containsRecord(record.name) ? update(record) : create(record))
```

```pseudo title="Prefer"
# sites/application/use-cases/queries/plan-site.use-case
function createPlanSite({ world })
  return function(input, context)
    let observed = world.observe(input.config.target, context)

    return planChanges(input.config, observed)

# sites/domain/plan/services/plan-changes.service
function planChanges(config, observed)
  return config.records.map(record =>
    planRecord(record, observed.record(record.name)))
```
