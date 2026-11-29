---
level: should
fact-type: artefact-imports-artefact
about: {role: imported, concept: configuration-provider}
with: []
tightens: null
---

The **configuration provider** is imported only by the **composition root**, which hands each **unit** the **values** it needs, and by **specs**. It implements no **port**.

## Why

A unit that takes its settings from the provider, imported or handed in behind a port, reaches the configuration inputs through it instead of taking the values the root hands it, so a spec cannot drive it without setting them.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
import { parseConfig } from "infrastructure/config"

function createOrderRepository({ client, env })
  let table = parseConfig(env).ordersTable
```

```pseudo title="Avoid"
# shipping/application/contracts/config.port
type ConfigPort = { get: function(String): String }

# shipping/application/use-cases/queries/quote-shipping.use-case
function createQuoteShipping({ config: ConfigPort })
  return function(input, context)
    return priceByWeight(input.weightGrams, parseMoney(config.get("RATE_PER_KILO")))
```

```pseudo title="Prefer"
# root/orders
import { parseConfig } from "infrastructure/config"

let config = parseConfig(env)
let orderRepository = createOrderRepository({ client, table: config.ordersTable })

# orders/infrastructure/database/order-repository.adapter
function createOrderRepository({ client, table })
```
