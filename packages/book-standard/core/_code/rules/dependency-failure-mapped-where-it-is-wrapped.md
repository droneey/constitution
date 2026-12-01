---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: code
with: []
tightens: null
---

All **code** that wraps a **dependency** maps each **failure** of it that it recognises to one of the **program**'s own. Every **expected failure** the **program** raises is an **error** of its own, never one of the **framework** that serves it. Where the **language** raises **failures**, every **value** raised is an **error**, never a **string**, a plain object or another **value**. Exempt: from the third sentence, the **value** a **framework**'s **contract** has its callers raise to steer it.

## Why

A dependency's failure that leaves its wrapper unmapped ties every caller to the dependency's errors, so a change of dependency breaks code far from it.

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
