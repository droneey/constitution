---
level: must
fact-type: code-makes-decision
about:
  role: decision
  concept: business-rule
with: []
tightens: null
---

Every **rule of the business** a **feature** decides on the **answer** of an **asking port** accepts that the **answer** may come from data that lags.

## Why

The adapter of an asking port may answer from data that lags behind the other feature, so a rule that cannot accept the lag, decided on that answer, lets through what the other feature would refuse — an anti-corruption layer.

## Examples

```pseudo title="Avoid"
# composition/order-shipping/infrastructure/billing/payment-check.adapter
import { invoiceRepository } from "features/billing/infrastructure/database"

function checkIsPaid(orderId, context)
  let invoice = call invoiceRepository.findByOrder(orderId, context)
  return invoice.status is Paid
```

```pseudo title="Prefer"
# composition/order-shipping/infrastructure/billing/payment-check.adapter
import { findInvoiceForOrder, Invoice } from "features/billing"

function checkIsPaid(orderId, context)
  let invoice = call findInvoiceForOrder({ orderId }, context)
  return invoice is not <absent> and Invoice.checkIsPaid(invoice)
```
