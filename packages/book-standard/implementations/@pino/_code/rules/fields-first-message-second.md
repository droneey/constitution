---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: value
with: []
tightens: null
---

Every record's fields come first and its fixed message second. The fields object is the first argument and the message the second, never a message first with **values** after it.

## Why

Pino puts a value after a message into the message only through a placeholder, and drops every value no placeholder takes, so a record written message first carries its values in its text, where no filter of fields finds them, or loses them without a warning.

It builds on `diagnostics-written-through-a-logger`.

## Examples

```ts title="Avoid"
logger.info('order placed', { orderId: order.id, total: order.total });
```

```ts title="Prefer"
logger.info({ orderId: order.id, total: order.total }, 'order placed');
```
