---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: identifier
with: []
tightens: null
---

While the **program** stores the **aggregate** its **command** starts,
every **identifier** an **outside system** mints for it is saved with it.
Each is saved beside the caller's **identifier**.
Every **value** from that system that the **user** needs at once to follow up the change,
such as the **address** of a payment **page** or a booking's **confirmation** code,
is saved with the **aggregate** too, for a **query** to read.

## Why

An outside identifier or follow-up the command returned would make it half a query,
and one kept nowhere leaves no query able to find what the outside system made —
command–query separation.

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
