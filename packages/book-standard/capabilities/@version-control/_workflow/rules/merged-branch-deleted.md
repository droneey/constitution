---
level: should
fact-type: activity-changes-artefact
about: {role: artefact, concept: version-control-branch}
with: []
tightens: null
---

Every **version-control branch** is deleted once its **change request** is merged.

## Why

A merged version-control branch left behind invites a push that no longer reaches the main line, and the list of version-control branches stops saying what is in flight.

## Examples

```text title="Avoid"
#140 merged
branches:  main  feature/140-partial-refunds  feature/152-gift-cards
```

```text title="Prefer"
#140 merged, its branch deleted
branches:  main  feature/152-gift-cards
```
