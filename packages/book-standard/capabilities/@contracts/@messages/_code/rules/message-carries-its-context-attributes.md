---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: message
with: []
tightens: null
---

Every **message** carries its **message type**, its source and its **time**.
Where the **message broker** leaves the choice of **names**, they carry CloudEvents' **names**.
The **time** is that of what the **message** records, never that of its send.
Exempt: a **message** whose source gives no **time** for what it records,
which carries the **time** of its send.

## Why

A message without its type, source and time cannot be routed,
traced to its sender or placed among the others,
and names each program chooses its own way make every message consumer map them again,
while a source that never learns when its fact happened has only its send to give,
as CloudEvents allows — CloudEvents.

## Examples

```text title="Avoid"
{
  "orderId": "ord-7",
  "amount": "48.00",
  "sentAt": "2026-11-08T10:00:05Z"
}
```

```text title="Prefer"
{
  "id": "msg_01J9Z3",
  "type": "com.shop.orders.order-paid.v1",
  "source": "/orders",
  "time": "2026-11-08T10:00:01Z",
  "data": { "orderId": "ord-7", "amount": "48.00" }
}
```
