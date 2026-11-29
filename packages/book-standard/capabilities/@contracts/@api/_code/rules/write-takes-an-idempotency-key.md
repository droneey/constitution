---
level: must
fact-type: call-carries-value
about: {role: value, concept: idempotency-key}
with: []
tightens: null
---

Every **API write** a repeat would perform twice takes an **idempotency key**. For a creation the key is the **identifier** of what it creates, which the caller holds before it asks, made by itself or issued to it ahead by the server, and which the record keeps as long as it lives; for any other **API write**, such as a payment captured or a message sent, it is a key the server keeps.

## Why

A caller retries a write whose answer it lost, and without the key the retry creates a second order or a second charge.

## Examples

```text title="Avoid"
operation createOrder
  input:  { lines: OrderLine[] }

operation capturePayment
  input:  { orderId: OrderId, amount: Money }
```

```text title="Prefer"
operation createOrder
  input:  { orderId: OrderId, lines: OrderLine[] }
          orderId is made by the caller

operation capturePayment
  input:  { orderId: OrderId, amount: Money, idempotencyKey: string }
```
