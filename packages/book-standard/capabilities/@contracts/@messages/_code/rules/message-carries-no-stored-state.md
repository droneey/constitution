---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: message
with: []
tightens: null
---

Every **message** holds only its **identifiers** and what it says, never the publisher's stored **state** beyond that. What it says is what happened, for an **event**, or what is asked, for a **command message**. Exempt: the new **state** of the object an **event** announces, in fields its **contract** declares.

## Why

A message that carries the publisher's stored state ties each message consumer to the publisher's storage, so a change to that storage breaks message consumers that only needed what the message says, while a new state in declared fields is a contract the publisher keeps whatever its storage, which spares each consumer a call back — event-carried state transfer (Fowler).

## Examples

```pseudo title="Avoid"
call broker.publish("orders.order-paid", {
  id: messageId,
  order: orderRepository.readRow(payment.orderId),
}, context)
```

```pseudo title="Prefer"
call broker.publish("orders.order-paid", {
  id: messageId,
  orderId: payment.orderId,
  amount: payment.amount,
  paidAt: payment.capturedAt,
}, context)
```
