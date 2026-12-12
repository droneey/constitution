---
level: should
fact-type: value-derived-from-value
about:
  role: derived
  concept: model-memory
with: []
tightens: null
---

Every **model memory** written from **outside input** keeps the **source** it came from.

## Why

Model memory written from a poisoned page steers every later model run that reads it,
and one with no source can be neither traced to the page nor removed with it.

## Examples

```pseudo title="Avoid"
call memory.write(run.person.id, {
  note: extracted.fact,
})
```

```pseudo title="Prefer"
call memory.write(run.person.id, {
  note: extracted.fact,
  source: { url: page.url, fetchedAt: page.fetchedAt },
})
```
