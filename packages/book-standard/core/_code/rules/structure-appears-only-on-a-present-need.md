---
level: should
fact-type: artefact-justified-by-need
about:
  role: artefact
  concept: structure
with: []
tightens: null
---

Every **structure** appears only when a **present need** demands it, never in anticipation of one.

## Why

A structure made in advance guesses its axis and is torn out before it fits — you aren't gonna need it.

## Examples

```pseudo title="Avoid"
class PaymentAdapterFactory  # one adapter, a factory "for the future"
  function create(kind)
    return createCardPaymentAdapter({ client })

let payments = PaymentAdapterFactory.create("card")
```

```pseudo title="Prefer"
# payments/application/contracts/payment.port
type PaymentPort = { charge(card, amount) }

# root/payments
let payments = createCardPaymentAdapter({ client })
```
