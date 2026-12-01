---
level: must
fact-type: activity-changes-artefact
about:
  role: artefact
  concept: shared-format
with: []
tightens: null
---

Every **shared format** changes in steps, by expand and contract. Each change keeps the old data and the running readers working: the readers learn the new form beside the old one first, the writers and the stored data move to it next, and the old form is removed last. Every change is checked against the last release, failing on every change that breaks a reader or a writer of it, such as a removal, a rename, a narrowed **type** or a new required part. Exempt: the **format** of a **store** whose readers all stop while the **format** changes, such as an embedded database its one **program** migrates as it opens it, and, from the third sentence, the removal of an old form its readers and writers have all left or were told would go on a date now past.

## Why

Data and readers deployed before a change outlive it, and a breaking change reads like any other in review — the expand–contract pattern.

## Examples

```mermaid title="Diagram"
flowchart LR
  A[Readers accept both] --> B[Writers write new]
  B --> C[Data migrated]
  C --> D[Old form removed]
```
