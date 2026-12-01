---
level: must
fact-type: call-carries-value
about:
  role: value
  concept: idempotency-key
with: []
tightens: null
---

Every **API write** a repeat would perform twice takes an **idempotency key**, the idempotency-key pattern. For a creation, the key is the **identifier** of what it creates: the caller holds it before it asks, made by itself or issued to it ahead by the server, and the record keeps it as long as it lives. For any other **API write**, such as a payment captured or a message sent, it is a key the server keeps. A key the server keeps is bound to the caller that sent it, so a repeat from another caller never gets its stored **answer**. It lives for a time the **API contract** declares. An **API request** whose **idempotency key** was already seen with other input is refused as a reused key, never run and never given the first **answer**. Exempt: from the sixth sentence, an **API request** whose **idempotency key** is a creation's own **identifier**, sent to an **operation** that also replaces what it names, which the other input replaces.

## Why

A caller retries a write whose answer it lost, and without the key the retry creates a second order or a second charge; a key shared across callers hands one caller's stored answer to another, and a caller that does not know how long a key is kept cannot tell how long a retry stays safe — the IETF's Idempotency-Key header draft.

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
