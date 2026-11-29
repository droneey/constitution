---
level: must
fact-type: activity-changes-artefact
about: {role: artefact, concept: shared-format}
with: []
tightens: null
---

Every **shared format** changes in steps. Each change keeps the old data and the running readers working: the readers learn the new form beside the old one first, the writers and the stored data move to it next, and the old form is removed last. Exempt: the **format** of a **store** whose readers all stop while the **format** changes, such as an embedded database its one **program** migrates as it opens it.

## Why

Data written before a change and readers deployed before it outlive the change, and a format switched in one step breaks them — the expand–contract pattern.

## Examples

```mermaid title="Diagram"
flowchart LR
  A[Readers accept both] --> B[Writers write new]
  B --> C[Data migrated]
  C --> D[Old form removed]
```
