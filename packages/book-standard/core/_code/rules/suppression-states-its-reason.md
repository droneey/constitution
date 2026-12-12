---
level: should
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: suppression
with: []
tightens: null
---

Every **suppression** states its **reason**, in the **suppression** itself where its form takes one.
Exempt: a **suppression** a **preset** writes,
whose **reason** is the Why of the **rule** it is keyed by.

## Why

A suppression without its reason leaves the next reader unable to tell
whether the exception still holds, so it is kept for ever or removed blind.

## Examples

```pseudo title="Avoid"
# lint-ignore-next-line complexity
function getVatRate(country, category)
```

```pseudo title="Prefer"
# lint-ignore-next-line complexity: one branch per country of the tax table
function getVatRate(country, category)
```
