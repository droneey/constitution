---
level: should
fact-type: artefact-carries-mark
about: {role: artefact, concept: code}
with: []
tightens: null
---

All **code** kept only for its old callers is marked deprecated where it is declared.

## Why

Code kept for old callers without the mark draws new ones, who build on what is meant to go.

## Examples

```pseudo title="Avoid"
# kept for the mobile app 2.x
export function price(order)
  return priceWithTax(order)
```

```pseudo title="Prefer"
# @deprecated Use priceWithTax; kept
# for the mobile app 2.x.
export function price(order)
  return priceWithTax(order)
```
