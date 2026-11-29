---
level: should
fact-type: run-reports-knowledge
about: {role: run, concept: reconciliation-run}
with: []
tightens: null
---

Every **reconciliation run**'s report holds an entry for each of its **reconciliation stages**: skipped with its **reason**, unchanged, changed, ran or failed.

## Why

A report of the reconciliation run as a whole hides what happened to each part, and the user of a failed reconciliation run cannot tell where it ended.

## Examples

```text title="Avoid"
$ sitectl apply site.config
error: run failed
```

```text title="Prefer"
$ sitectl apply site.config
validate   unchanged
render     changed    3 files
plan       failed     zone shop.example did not answer
apply      skipped    no plan to apply
```
