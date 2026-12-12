---
level: must
fact-type: failure-reaches-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** crossing a **port**, a **port callback**'s among them,
is one the **port** declares or a **defect** of the **program**'s own,
never of the **dependency**'s own **type**.

## Why

A caller of a port acts on the port's failures alone,
so a failure the port never declared reaches it as a case none of its callers wrote,
and a vendor's failure type that passes as a defect ties every layer it crosses to that vendor —
ports and adapters.

## Examples

```pseudo title="Avoid"
# payments/infrastructure/payment-provider/payment.adapter
function charge(payment, context)
  return call client.charge(convertToCharge(payment), context)
```

```pseudo title="Prefer"
# payments/application/contracts/payment.port
type PaymentPort = {
  charge: function(payment, context): Charge | PaymentDeclinedError
}

# payments/infrastructure/payment-provider/payment.adapter
function charge(payment, context)
  try
    return call client.charge(convertToCharge(payment), context)
  catch error
    if error.type is "card_error" then
      throw new PaymentDeclinedError({ cause: error })

    throw new PaymentProviderDefect({ cause: error })
```
