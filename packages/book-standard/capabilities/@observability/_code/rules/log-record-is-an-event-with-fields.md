---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: log-record}
with: []
tightens: null
---

Every **log record**'s message is a fixed phrase that names what happened, never formatted with its **values**. Its **values** travel as fields beside it.

## Why

A value formatted into the message makes a new string of every record, so one event can no longer be counted or searched as one and its values cannot be filtered — structured logging.

## Examples

```pseudo title="Avoid"
logger.info("order " + order.id + " placed for " + order.totalCents + " cents")
```

```pseudo title="Prefer"
logger.info("order placed", { orderId: order.id, totalCents: order.totalCents })
```
