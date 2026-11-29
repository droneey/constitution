---
level: must
fact-type: code-delivers-event
about: {role: event, concept: analytics-event}
with: []
tightens: null
---

Every **analytics event** is sent once per **occurrence** of what it records. A screen that redraws, a **request** that retries or a **handler** that runs twice sends it no second time.

## Why

An event sent twice doubles its measure, and nobody can tell afterwards which half is real.

It builds on `operation-idempotent-by-design`.

## Examples

```pseudo title="Avoid"
# payments/presentation/bindings/events/payment-captured
function onPaymentCaptured(message, { recordPayment, analytics }, context)
  call recordPayment(parseRecordPaymentInput(message), context)
  call analytics.send(paymentCaptured({ order_id: message.orderId }))
# the provider delivers a message more than once
```

```pseudo title="Prefer"
# payments/presentation/bindings/events/payment-captured
function onPaymentCaptured(message, { recordPayment, analytics }, context)
  let outcome = recordPayment(parseRecordPaymentInput(message), context)

  if outcome is Recorded then
    call analytics.send(paymentCaptured({ order_id: message.orderId }))
```
