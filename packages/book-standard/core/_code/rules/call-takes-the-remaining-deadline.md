---
level: should
fact-type: call-carries-value
about: {role: call, concept: call-across-a-process-boundary}
with: []
tightens: null
---

While a **request** or a job has a **deadline**, every **call across a process boundary** made for it takes the time it has left. No such **call across a process boundary** has a **timeout** of its own longer than that time.

## Why

A nested call with a full timeout of its own keeps working after its caller has stopped waiting, and its answer reaches nobody — deadline propagation.

## Examples

```pseudo title="Avoid"
# checkout/application/use-cases/commands/check-out.use-case
function createCheckOut({ pricing, payments })
  return function(input, context)
    let quote = pricing.quote(input.cartId, {
      timeout: QUOTE_TIMEOUT,
    })

    call payments.charge(quote, {
      timeout: CHARGE_TIMEOUT,
    })
```

```pseudo title="Prefer"
# checkout/application/use-cases/commands/check-out.use-case
function createCheckOut({ pricing, payments })
  return function(input, context)
    let quote = pricing.quote(input.cartId, {
      deadline: context.deadline,
    })

    call payments.charge(quote, {
      deadline: context.deadline,
    })
```
