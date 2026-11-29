---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: code}
with: []
tightens: null
---

No **code** but an **entry file** imports the **composition root**. Exempt: a **spec**.

## Why

The root knows every concrete choice, and code that imports it can no longer be tested with fakes.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
import root from "root"

function createPlaceOrder({ cartRepository })
  return function(input, context)
    let orderRepository = root.orderRepository
    let cart = cartRepository.find(input.cartId, context)

    call orderRepository.save(place(input.orderId, cart), context)
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
function createPlaceOrder({ cartRepository, orderRepository })
  return function(input, context)
    let cart = cartRepository.find(input.cartId, context)

    call orderRepository.save(place(input.orderId, cart), context)

# main
import run from "root"

run(process.env)
```
