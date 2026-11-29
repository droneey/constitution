---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: adapter}
with: []
tightens: null
---

Every **adapter** imports only its own **adapter module**, its **port owner**'s **domain layer** and **ports**, and the **shared layers**, never a **use case**, a **presentation**, another **composition module** or another **adapter module**. Exempt: an **adapter through another feature**, as it reaches the asking **feature** and the answering one, the answering one's **query** among them, through their **surfaces**, and the **event port's adapter**, as it imports the **surfaces** of the **features** whose **events** it maps.

## Why

Adapters that know each other or their callers form a hidden second program beside the domain.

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
