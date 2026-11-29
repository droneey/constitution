---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: log-record}
with: []
tightens: log-record-is-an-event-with-fields
---

Every **value** of a **log record** is a field passed in `extra`, never a `%s` argument or an f-string in the message.

## Why

A value formatted into the message reaches the collector as text no query can filter on, while `extra` is how the standard logger carries a field, which `ExtraAdder` lifts into the event.

## Examples

```py title="Avoid"
logger.info(f"order {order.id} placed for {order.total}")
```

```py title="Prefer"
logger.info("order placed", extra={"order_id": order.id, "total": str(order.total)})
```
