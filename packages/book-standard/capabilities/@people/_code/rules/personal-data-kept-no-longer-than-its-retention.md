---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: personal-data
with: []
tightens: null
---

All **personal data** is deleted or made anonymous when the retention period of its purpose ends. Exempt: a backup, which keeps the data until the retention period the project sets for its backups ends.

## Why

Data kept past its purpose is a liability that grows with every breach and every request.

## Examples

```text title="Avoid"
closed accounts
  retention   30 days
  deleted     never
```

```text title="Prefer"
closed accounts
  retention   30 days
  deleted     daily by erase-closed-accounts,
              every account closed 30 days ago
```
