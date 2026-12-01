---
level: should
fact-type: artefact-justified-by-need
about:
  role: artefact
  concept: structure
with: []
tightens: null
---

Every **structure** appears only when a **present need** demands it, never one that only forwards, restates or anticipates. Exempt: a **structure** that is a **file** whose one job is to re-export, an **implementation** of one part's **contract** that calls another part or something outside the **program**, and the one door a part offers for each of its **operations**, through which every caller reaches it.

## Why

A structure made in advance guesses its axis and is torn out before it fits, and a unit that only forwards adds a file to read and change for nothing — you aren't gonna need it.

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
