---
level: should
fact-type: artefact-lies-beside-artefact
about:
  role: artefact
  concept: impact-assessment
with: []
tightens: null
---

Every **assessment of a processing's impact** is kept beside the **inventory**.

## Why

An assessment kept apart from the inventory is not found when the processing it weighed changes, so the change goes on unassessed.

## Examples

```text title="Avoid"
shop/
└── privacy/
    └── inventory
credit-check assessment   in a shared drive
```

```text title="Prefer"
shop/
└── privacy/
    ├── inventory
    └── assessments/
        └── credit-check
```
