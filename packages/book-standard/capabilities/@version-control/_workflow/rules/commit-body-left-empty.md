---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: commit-body}
with: []
tightens: null
---

The **commit body** of every **version-control commit** is left empty.

## Why

The reason is reviewed in the change request, and a body written beside it is a second account nobody reviews.

## Examples

```text title="Avoid"
fix: Round invoice totals to the cent

Totals of three or more lines were off by a cent
because each line was rounded before the sum.
```

```text title="Prefer"
fix: Round invoice totals to the cent
```
