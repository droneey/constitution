---
level: must
fact-type: occurrence-changes-runtime-entity
about:
  role: occurrence
  concept: reconciliation-run
with: []
tightens: null
---

Every **reconciliation run** leaves untouched what a section, or a later field,
that the **config file** leaves out would manage.
For a section it leaves out, the **reconciliation run** creates,
changes and removes nothing of what that section would manage.
A later field is one a later release added to a **section of the config file**,
and while the **config file** leaves it out,
the **reconciliation run** changes nothing of what that field would manage.

## Why

A missing section read as “remove everything” destroys what the user only chose not to manage,
and a later field filled in by default makes a decision the user never saw,
while what is left out and left untouched keeps every config file written
before it doing what it did.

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
