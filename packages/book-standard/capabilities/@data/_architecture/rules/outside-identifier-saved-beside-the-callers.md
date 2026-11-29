---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: identifier}
with: []
tightens: null
---

While the **program** stores the **aggregate** its **command** starts, every **identifier** an **outside system** mints for that **aggregate** is saved beside the caller's **identifier**, by the **use case** through the **aggregate repository**, for a **query** to read. The **port** to that system reports it as the outcome of the change.

## Why

An outside identifier the command returned would make it half a query, and one kept nowhere leaves no query able to find what the outside system made.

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
