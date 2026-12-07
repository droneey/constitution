---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: identifier
with: []
tightens: null
---

Where the **binding units** keep the **remote-data cache**, every outside **identifier** and follow-up a **remote system** minted for a **command** storing no **aggregate**, such as the **address** of a payment **page**, is written by the **binding unit** into the **remote-data cache** entry of the **command**'s **query** under its caller's **identifier**, and that **query** reads it there.

## Why

A command that kept what the remote system minted nowhere loses it with the answer to its first attempt, so the caller can neither retry safely nor find what it started — command–query separation.

## Examples

```pseudo title="Avoid"
# payments/application/use-cases/commands/start-payment.use-case
function createStartPayment({ provider })
  return function(input, context)
    let session = await provider.openSession(input.paymentId, input.amountCents, context)

    return session.checkoutUrl  # lost with the first attempt's answer
```

```pseudo title="Prefer"
# payments/application/use-cases/commands/start-payment.use-case
function createStartPayment({ provider, progress })
  return function(input, context)
    let session = await provider.openSession(input.paymentId, input.amountCents, context)

    progress.report(input.paymentId, { sessionId: session.id, checkoutUrl: session.checkoutUrl })

# payments/presentation/bindings/commands/start-payment
let progress = {
  report: function(paymentId, started)
    cache.write(paymentKeys.buildDetail(paymentId), started)
}
```
