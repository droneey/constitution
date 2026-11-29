---
level: should
fact-type: function-returns-value
about: {role: function, concept: function}
with: []
tightens: null
---

Every primitive whose one atomic step changes and reports, such as a compare-and-set or a take from a queue, and every **function** that is one **call** to an **outside system** that reports the **identifier** it minted, returns only what it reports.

## Why

A function that changes something and returns more than its one report hands its caller a reason to call it for that answer, and a call made for an answer changes something again — command–query separation.

## Examples

```pseudo title="Avoid"
function startPayment(gateway, request)
  let paymentId = gateway.start(request)

  return { paymentId, status: gateway.status(paymentId) }
```

```pseudo title="Prefer"
function startPayment(gateway, request) -> PaymentId
  return gateway.start(request)
```
