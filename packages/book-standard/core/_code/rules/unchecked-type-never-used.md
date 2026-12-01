---
level: must
fact-type: value-has-type
about:
  role: type
  concept: type
with: []
tightens: null
---

While its **language** has a **type** that switches the **type** checker off, all **code** keeps the checker on: no **value**, **parameter**, return or **type** argument has that **type**, in **specs** too, whether it is written or inferred for lack of an annotation.

## Why

That type switches the checker off for everything it touches and spreads through every value that passes it on, so an error the checker would catch reaches run time.

## Examples

```pseudo title="Avoid"
function refundPayment(payment: Any)
  call payments.refund(payment.id)
```

```pseudo title="Prefer"
function refundPayment(payment: Payment)
  call payments.refund(payment.id)
```
