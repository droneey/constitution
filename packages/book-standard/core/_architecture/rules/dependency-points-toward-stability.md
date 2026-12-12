---
level: should
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: unit
with: []
tightens: null
---

Every **unit** depends only on **units** no less stable than itself.

## Why

A unit others rely on that depends on one with less reason to stay put changes whenever
that one does, and carries the change to all of them — the stable dependencies principle.

## Examples

```pseudo title="Avoid"
# money/money
import Theme from "checkout/theme"  # money, changed yearly, now moves with a weekly theme

function formatMoneyText(amount)
  return Theme.formatCurrency(amount)
```

```pseudo title="Prefer"
# checkout/theme
import Money from "money/money"

function formatPrice(amount)
  return Money.formatText(amount)
```
