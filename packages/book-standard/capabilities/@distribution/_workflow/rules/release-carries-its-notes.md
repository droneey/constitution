---
level: should
fact-type: release-carries-artefact
about: {role: release, concept: release-of-a-distributed-package}
with: []
tightens: null
---

Every **release of a distributed package** carries notes that say what changed.

## Why

A consumer decides on the notes whether and how to update, and a release without them leaves every consumer to read the diff.

## Examples

```text title="Avoid"
price-kit 2.2.0
  notes   (none)
```

```text title="Prefer"
price-kit 2.2.0
  notes   Added formatMoneyRange.
          Fixed rounding of negative
          amounts in formatMoney.
```
