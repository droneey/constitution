---
level: should
fact-type: function-decides-on-value
about: {role: function, concept: function}
with: []
tightens: null
---

Every **function** that uses the **time** or the **configuration** takes it as input or through a **unit** it is handed, such as a clock, never reading it from where it runs.

## Why

A function that reads the time or the configuration from where it runs answers differently on each machine and each run, so a spec cannot pin its answer and a caller cannot see what it depends on.

## Examples

```pseudo title="Avoid"
function placeOrder(cart)
  return cart with { placedAt: systemClock.readTime() }

function createPaymentClient()
  return createStripeClient(env("STRIPE_KEY"))
```

```pseudo title="Prefer"
function placeOrder(cart, clock)
  return cart with { placedAt: clock.readTime() }

function createPaymentClient(stripeKey)
  return createStripeClient(stripeKey)
```
