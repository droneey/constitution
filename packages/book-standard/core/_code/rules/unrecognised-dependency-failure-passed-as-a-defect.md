---
level: must
fact-type: failure-reaches-code
about: {role: failure, concept: failure}
with: []
tightens: null
---

Every **failure** of a **dependency** that the **code** wrapping it does not recognise passes on as a **defect**, wrapped at most once in a **defect** of the **program**'s own, never as an **expected failure**.

## Why

A dependency's failure mapped to an expected failure hands its caller a case it cannot act on.

## Examples

```pseudo title="Avoid"
# payments/infrastructure/card-gateway/payment.adapter
function charge(payment, context)
  try
    call client.charge(convertToCharge(payment), context)
  catch error
    throw new PaymentDeclinedError(
      { cause: error })
```

```pseudo title="Prefer"
# payments/infrastructure/card-gateway/payment.adapter
function charge(payment, context)
  try
    call client.charge(convertToCharge(payment), context)
  catch error
    if error.kind is "declined" then
      throw new PaymentDeclinedError(
        { cause: error })

    if error.kind is "rate-limited" then
      throw new PaymentUnavailableError(
        { cause: error })

    throw error
```
