---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: reconciliation-run}
with: []
tightens: null
---

For every section the **config file** leaves out, a **reconciliation run** creates, changes and removes nothing of what that section would manage.

## Why

A missing section read as “remove everything” destroys what the user only chose not to manage.

## Examples

```pseudo title="Avoid"
# sites/domain/plan/services/plan-changes.service
function planBuckets(config, observed)
  let declared = config.buckets ?? []

  return computeBucketChanges(declared, observed.buckets)
```

```pseudo title="Prefer"
# sites/domain/plan/services/plan-changes.service
function planBuckets(config, observed)
  if config.buckets is <absent> then
    return []

  return computeBucketChanges(config.buckets, observed.buckets)
```
