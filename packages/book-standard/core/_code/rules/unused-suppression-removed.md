---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: null
---

Every **suppression** is removed once it silences nothing.

## Why

A suppression left after its finding is gone silences the next finding on its line unseen.

## Examples

```pseudo title="Avoid"
# lint-ignore-next-line complexity: one branch per country of the tax table
function getVatRate(country, category)
  return VAT_RATES[country][category]
```

```pseudo title="Prefer"
function getVatRate(country, category)
  return VAT_RATES[country][category]
```
