---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: adapter-module
with: []
tightens: null
---

Every **adapter module**, each **adapter** and **edge worker** in it, imports no **use case**,
no **presentation**, no **composition root** and no other **adapter module**.

## Why

Adapters and edge workers that know each other
or their callers form a hidden second program beside the domain.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
import { Order } from "../../domain/order/entities"
import { toCents } from "../payment-provider"
import { placeOrder } from "../../application/use-cases/commands"
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
import { Order } from "../../domain/order/entities"
import { OrderRepositoryPort } from "../../application/contracts"
import { toCents } from "libs/money"
```
