---
level: must
fact-type: artefact-imports-artefact
about:
  role: importer
  concept: feature
with: []
tightens: null
---

Every **feature** is combined with another only by a **layer** above them,
composition or the **program's presentation**, and never imports it.
Every **composition module** composes in itself what it needs of the **features**,
never importing another **composition module**: what two of them need is composed in each,
or the two become one **module**.
Exempt: from the first sentence, a **composition module**.

## Why

A feature or a composition module that knows another of its level cannot change, be tested,
be removed or be read alone, and a composition module
that leans on another becomes a layer above it, so composition stops being one flat level.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/place-order.use-case
import { getCustomer } from "features/customers"
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/place-order.use-case
import { CustomerStandingPort } from "../../contracts"

# composition/ordering/infrastructure/customers/customer-standing.adapter
import { CustomerStandingPort } from "features/orders"
import { getCustomer, Customer } from "features/customers"
```
