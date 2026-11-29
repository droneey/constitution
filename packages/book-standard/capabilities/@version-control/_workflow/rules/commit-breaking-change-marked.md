---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: commit-header}
with: []
tightens: null
---

Every **version-control commit** whose **change** a consumer has to adapt to carries `!` right before the colon of its **header**.

## Why

An unmarked break is released by the release automation as a version its consumers trust not to break them, and every consumer who trusts it breaks on update.

## Examples

```text title="Avoid"
feat: Return order totals as minor units
  - "total": "120.00"
  + "total": 12000
```

```text title="Prefer"
feat!: Return order totals as minor units
  - "total": "120.00"
  + "total": 12000
```
