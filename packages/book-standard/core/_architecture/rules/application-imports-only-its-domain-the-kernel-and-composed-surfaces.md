---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: application-layer}
with: []
tightens: null
---

Every **application layer** imports, of the **program**'s **code**, only itself, its **domain layer**, the **kernel** and, in a **composition module**, the **surfaces** of the **features** it composes, never an **adapter**, a **presentation** or the **composition root**.

## Why

A use case that knows a framework, an adapter or a transport can run nowhere else, and the next interface, worker or subcommand must write it again — ports and adapters.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
import { createOrderRepository } from "orders/infrastructure/database"
import { orderIds } from "root"
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
import { OrderRepositoryPort } from "orders/application/contracts"
import { create } from "orders/domain/order/transitions"
import { Money } from "kernel"
```
