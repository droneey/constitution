---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: identifier
with: []
tightens: null
---

Where the **binding units** keep the **remote-data cache**, every outside **identifier** of a **command** storing no **aggregate** is cached under its caller's. That is what the **remote system** minted for the **command** and the follow-up its **port** reported, such as the **address** of a payment **page**: the **use case** hands them to the **progress reporter** with the caller's **identifier**, the **binding unit** writes them into the **remote-data cache** entry of the **command**'s **query** under that **identifier**, and that **query** reads them there.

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

## Library
