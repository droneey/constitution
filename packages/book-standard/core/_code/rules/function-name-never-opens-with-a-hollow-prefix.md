---
level: should
fact-type: name-opens-with-word
about: {role: name, concept: function-name}
with: []
tightens: null
---

No **function name** opens with a **hollow prefix**, one of ${parameter.hollow-prefixes}. Exempt: a **handler name** and an **imposed name**.

## Why

A hollow prefix says neither whether a call acts, may fail or builds, so its caller reads the body to learn what the name should have said — parse, don't validate.

## Examples

```pseudo title="Avoid"
function validateCoupon(code) -> boolean
function tryChargeCard(payment)
function safeParseQuantity(text)
function makeInvoice(order)
```

```pseudo title="Prefer"
function parseCoupon(code) -> Coupon | InvalidCouponError
function chargeCard(payment) -> Charge | CardDeclinedError
function parseQuantity(text) -> Quantity | InvalidQuantityError
function issueInvoice(order) -> Invoice
```
