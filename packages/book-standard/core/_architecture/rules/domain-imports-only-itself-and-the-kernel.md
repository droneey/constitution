---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: domain-layer}
with: []
tightens: null
---

Every **domain layer** imports, of the **program**'s **code**, only itself and the **kernel** outside the **kernel**'s ${parameter.contract}/, never a **port**, a **use case** or anything of the **presentation**.

## Why

A domain layer that imports a port, a use case or the presentation changes whenever they do and can no longer be read or tested alone, though it is the most stable code of the program — the dependency rule.

## Examples

```pseudo title="Avoid"
# orders/domain/order/transitions/order.transitions
import { Money } from "kernel"
import { OrderRepositoryPort } from "../../../application/contracts"

function cancel(order, orders: OrderRepositoryPort, context)
  ...
```

```pseudo title="Prefer"
# orders/domain/order/transitions/order.transitions
import { Money } from "kernel"
import { Order } from "../entities"

function cancel(order: Order)
  ...
```
