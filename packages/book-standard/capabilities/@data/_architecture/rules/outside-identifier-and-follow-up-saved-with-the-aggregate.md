---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: identifier
with: []
tightens: null
---

While the **program** stores the **aggregate** its **command** starts, every outside **identifier** and follow-up **value** of it is saved with it. Every **identifier** an **outside system** mints for that **aggregate** is saved beside the caller's **identifier**. The **port** to that system reports such an **identifier** as the outcome of the change. Every **value** from an **outside system** that the **user** needs at once to follow up the change, such as the **address** of a payment **page** or a booking's **confirmation** code, is saved with the **aggregate**. Both are saved by the **use case** through the **aggregate repository**, for a **query** to read.

## Why

An outside identifier or follow-up the command returned would make it half a query, and one kept nowhere leaves no query able to find what the outside system made — command–query separation.

## Examples

```pseudo title="Avoid"
# payments/application/use-cases/commands/start-payment.use-case
function createStartPayment({ paymentRepository, paymentProvider })
  return function(input, context)
    let session = await paymentProvider.openSession(input.paymentId, input.amount, context)
    let started = startPayment({ paymentId: input.paymentId, orderId: input.orderId })

    await paymentRepository.save(started.payment, [started.event], context)

    return session.checkoutUrl  # kept nowhere a query can find it
```

```pseudo title="Prefer"
# payments/application/use-cases/commands/start-payment.use-case
function createStartPayment({ paymentRepository, paymentProvider })
  return function(input, context)
    let session = await paymentProvider.openSession(input.paymentId, input.amount, context)
    let started = startPayment({
      paymentId: input.paymentId,
      orderId: input.orderId,
      providerSessionId: session.providerSessionId,
      checkoutUrl: session.checkoutUrl
    })

    await paymentRepository.save(started.payment, [started.event], context)
```
