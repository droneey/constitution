---
level: should
fact-type: name-written-in-case
about: {role: name, concept: name}
with: []
tightens: null
---

Every **parameter of an analytics event** is named in the case of its **event**'s **name**.

## Why

A parameter named in another case than its event is mistyped by every reader who guesses it from the name, and reads empty in the report.

## Examples

```pseudo title="Avoid"
# tracking-plan
event order_placed {
  orderId: Identifier,
  paymentMethod: PaymentMethod
}
```

```pseudo title="Prefer"
# tracking-plan
event order_placed {
  order_id: Identifier,
  payment_method: PaymentMethod
}
```
