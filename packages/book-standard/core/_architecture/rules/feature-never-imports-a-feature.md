---
level: must
fact-type: artefact-imports-artefact
about: {role: importer, concept: feature}
with: []
tightens: null
---

Every **feature** is combined with another only by a **layer** above them, composition or the **program's presentation**, and never imports it. Exempt: a **composition module**.

## Why

A feature that knows another cannot change, be tested or be removed alone.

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
