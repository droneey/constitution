---
level: must
fact-type: value-holds-value
about: {role: whole, concept: message}
with: []
tightens: null
---

Every **message** carries an **identifier** its publisher mints once per **occurrence** and keeps across every **retry**. No **message broker** or publishing step mints it anew on a send.

## Why

A message consumer tells a redelivery from a new message only by an identifier that survives every retry, and one minted anew on each send defeats every check of duplicates — the idempotent receiver.

## Examples

```pseudo title="Avoid"
function publishOrderPaid(payment, context)
  retry up to 3 times on transient failure, with jittered backoff
    call broker.publish("orders.order-paid", {
      id: createMessageId(),
      orderId: payment.orderId,
    }, context)
```

```pseudo title="Prefer"
function publishOrderPaid(payment, context)
  let id = createMessageId()

  retry up to 3 times on transient failure, with jittered backoff
    call broker.publish("orders.order-paid", {
      id,
      orderId: payment.orderId,
    }, context)
```
