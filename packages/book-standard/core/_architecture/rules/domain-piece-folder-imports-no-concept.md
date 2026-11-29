---
level: should
fact-type: artefact-imports-artefact
about: {role: importer, concept: domain-shared}
with: []
tightens: null
---

Every **domain layer's shared folder**, ${parameter.piece}/, is imported by its **concepts** and imports none of them.

## Why

A `shared/` that knows a concept becomes part of it, and every other concept that uses it is tied to that concept unseen, or caught in a cycle with it.

## Examples

```pseudo title="Avoid"
# orders/domain/shared/value-objects/delivery-window.value-object
import { OrderStatus } from "../../order/value-objects"
```

```pseudo title="Prefer"
# orders/domain/shared/value-objects/delivery-window.value-object
import { CalendarDate } from "kernel"

# orders/domain/order/value-objects/order-status.value-object
import { DeliveryWindow } from "../../shared/value-objects"
```
