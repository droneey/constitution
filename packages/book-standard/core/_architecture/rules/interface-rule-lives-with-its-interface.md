---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: interface-rule
with: []
tightens: null
---

Every **rule of an interface** or a transport lives in the **presentation** or the **adapter** that owns it. It never lives in the **domain model**.

## Why

A rule of a transport in the domain model ties the business to a caller it should not know, and changes it whenever that caller's wishes do.

## Examples

```pseudo title="Avoid"
# orders/domain/order/entities/order.aggregate
function formatSummaryLine(order)
  return truncate(order.note, SMS_MAX_CHARACTERS)
```

```pseudo title="Prefer"
# orders/infrastructure/sms/shipping-notifier.adapter
function formatSmsText(order)
  return truncate(order.note, SMS_MAX_CHARACTERS)
```
