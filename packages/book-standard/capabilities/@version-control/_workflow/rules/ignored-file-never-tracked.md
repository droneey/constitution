---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: file}
with: []
tightens: null
---

No **file** the **ignore list** covers is tracked.

## Why

Version control goes on tracking a file it already tracks whatever the ignore list says, so an ignore rule alone leaves in the repository history what is already there.

## Examples

```text title="Avoid"
ignore list:  .env.local

tracked
  .env.local
  src/orders/order.ts
```

```text title="Prefer"
ignore list:  .env.local

$ untrack .env.local, keeping the file

tracked
  src/orders/order.ts
```
