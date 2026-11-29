---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: null
---

Every **suppression** silences one **finding**, sitting on the **finding**'s line or the line above it, or naming the **finding**.

## Why

A narrow suppression can be judged where it stands, and a broad one silences rules and lines nobody meant to.

## Examples

```pseudo title="Avoid"
# orders/tax
# lint-disable complexity: one branch per country of the tax table

function getVatRate(country, category)
  ...

function getExciseRate(product)
  ...
```

```pseudo title="Prefer"
# orders/tax
# lint-ignore-next-line complexity: one branch per country of the tax table
function getVatRate(country, category)
  ...

function getExciseRate(product)
  ...
```
