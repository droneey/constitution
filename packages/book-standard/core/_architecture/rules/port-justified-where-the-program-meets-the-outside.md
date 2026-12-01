---
level: should
fact-type: artefact-justified-by-need
about:
  role: artefact
  concept: port
with: []
tightens: null
---

Every **port** to an **outside system** is earned by the place where the **program** meets that system alone: with one **adapter** it is complete, not premature.

## Why

A call to an outside system made without a port lets that system's shape into the code that makes it, so every change of that system reaches the code, whether or not a second implementation ever arrives — ports and adapters.

## Examples

```pseudo title="Avoid"
# carts/application/use-cases/commands/expire-cart.use-case
# no port: there is only one clock
function createExpireCart({ cartRepository })
  return function(input, context)
    let cart = cartRepository.find(input.cartId, context)

    call cartRepository.save(expire(cart, readSystemTime()), context)
```

```pseudo title="Prefer"
# carts/application/contracts/clock.port
type ClockPort = { readTime: function(): Instant }

# carts/application/use-cases/commands/expire-cart.use-case
function createExpireCart({ cartRepository, clock })
  return function(input, context)
    let cart = cartRepository.find(input.cartId, context)

    call cartRepository.save(expire(cart, clock.readTime()), context)
```
