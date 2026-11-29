---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: deprecated-entry}
with: []
tightens: retired-code-marked-deprecated
---

Every **deprecated entry** of a **distributed package** names the version that removes it.

## Why

A deprecation without a removal version never ends, so consumers never plan the move and the entry is kept for ever or removed by surprise.

## Examples

```pseudo title="Avoid"
# @deprecated Use formatMoney.
export function formatPrice(amountCents)
  return formatMoney(money(amountCents, defaultCurrency))
```

```pseudo title="Prefer"
# @deprecated Use formatMoney. Removed in 4.0.0.
export function formatPrice(amountCents)
  return formatMoney(money(amountCents, defaultCurrency))
```
