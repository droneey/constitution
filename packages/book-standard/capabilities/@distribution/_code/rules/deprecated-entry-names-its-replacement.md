---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: deprecated-entry}
with: []
tightens: null
---

Every **deprecated entry** of a **distributed package** names its replacement.

## Why

A deprecation without a replacement leaves the consumer stuck between an entry that is going and nothing to move to.

## Examples

```pseudo title="Avoid"
# @deprecated Removed in 4.0.0.
export function formatPrice(amountCents)
  return formatMoney(money(amountCents, defaultCurrency))
```

```pseudo title="Prefer"
# @deprecated Use formatMoney. Removed in 4.0.0.
export function formatPrice(amountCents)
  return formatMoney(money(amountCents, defaultCurrency))
```
