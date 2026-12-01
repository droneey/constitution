---
level: must
fact-type: implementation-implements-contract
about:
  role: contract
  concept: asking-port
with: []
tightens: null
---

Every **asking port** is answered in composition only by **queries** of the **feature** it asks, called through that **feature**'s **surface**.

## Why

An ask answered by a command of the other feature changes what the asker only meant to read, and one answered past the other's surface ties composition to its internals — an anti-corruption layer.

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
