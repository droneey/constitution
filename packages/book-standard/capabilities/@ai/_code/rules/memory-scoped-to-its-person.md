---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: model-memory
with: []
tightens: null
---

Every **model memory** written from **outside input** is read back only by **model runs** for the **person** it was written for.

## Why

Model memory one person's run wrote from a poisoned page steers every other person's runs that read it, unseen, and hands them what the first person's text held.

## Examples

```pseudo title="Avoid"
function recall(run, query)
  return memory.search(query)
```

```pseudo title="Prefer"
function recall(run, query)
  return memory.search(query, { personId: run.person.id })
```
