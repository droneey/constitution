---
level: should
fact-type: artefact-imports-artefact
about: {role: importer, concept: domain-concept}
with: []
tightens: null
---

Every **concept of a domain layer** imports another **concept** of its **feature** only for its **identifier** and its **value objects**, never for its **entities**, transitions or services. Exempt: an **import** made by a **domain service** of several **concepts**, as it takes their **aggregates**.

## Why

A concept that reaches another's entities or transitions changes with them and can change them, and the boundary of each aggregate holds only on paper.

## Examples

```pseudo title="Avoid"
# orders/domain/shipment/transitions/shipment.transitions
import { Order } from "../../order/entities"
import { cancel } from "../../order/transitions"
```

```pseudo title="Prefer"
# orders/domain/shipment/transitions/shipment.transitions
import { OrderId, Address } from "../../order/value-objects"
```
