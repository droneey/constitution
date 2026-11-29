---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: suppression}
with: []
tightens: null
---

While its **tool** can name a **rule** in it, every **suppression** names the one **rule** it silences.

## Why

A suppression that names no rule silences every rule on its line, so a breach nobody meant to allow passes under it unseen.

## Examples

```pseudo title="Avoid"
# lint-ignore-next-line: one branch per country of the tax table
function getVatRate(country, category)
```

```pseudo title="Prefer"
# lint-ignore-next-line complexity: one branch per country of the tax table
function getVatRate(country, category)
```
