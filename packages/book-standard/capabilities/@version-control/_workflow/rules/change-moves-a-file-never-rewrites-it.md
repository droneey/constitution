---
level: should
fact-type: activity-changes-artefact
about:
  role: activity
  concept: change
with: []
tightens: null
---

Every **change** that moves a **file** moves it, never deletes it and writes it anew.

## Why

A file deleted and written anew can lose or alter its content unseen, and the repository history no longer follows it across the move, so its past stops at the change that moved it.

## Examples

```text title="Avoid"
deleted  billing/invoice
added    invoices/invoice   (written again from memory)
```

```text title="Prefer"
renamed  billing/invoice -> invoices/invoice
```
