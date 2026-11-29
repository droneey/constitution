---
level: should
fact-type: artefact-imports-artefact
about: {role: importer, concept: code}
with: []
tightens: null
---

No **code** but the **value objects** that need it imports a **format library** that the **domain layer** or the **kernel** imports. No **signature** mentions a **type** or a **failure** of one. Exempt: a **spec**.

## Why

A format library that leaks past its value objects makes the domain model speak its types, so replacing it reaches every rule that took them.

## Examples

```pseudo title="Avoid"
# orders/domain/order/transitions/order.transitions
import { Decimal } from "decimal-library"

function addLine(order, unitPrice: Decimal, quantity: Quantity)
  ...
```

```pseudo title="Prefer"
# kernel/value-objects/money.value-object
import { Decimal } from "decimal-library"

type Money = { minorUnits: Integer, currency: Currency }

function applyRate(money: Money, rate: Percentage): Money
  let amount = Decimal.of(money.minorUnits).times(rate.value).roundHalfEven()
  return { minorUnits: amount.toInteger(), currency: money.currency }

# orders/domain/order/transitions/order.transitions
function addLine(order, unitPrice: Money, quantity: Quantity)
  ...
```
