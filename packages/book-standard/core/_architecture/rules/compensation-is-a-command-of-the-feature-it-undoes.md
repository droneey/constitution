---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: compensation}
with: []
tightens: null
---

Every **compensation** is a **command** of the **feature** whose step it undoes.

## Why

An undo written in the composition module reaches past the feature's use cases and transitions, so the feature's rules no longer hold for it — the compensating transaction pattern.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/release-stock-for-checkout.use-case
return function(event: StockReleaseDue, context)
  call stockTable.increment(event.sku, event.quantity, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/release-stock-for-checkout.use-case
import { releaseStock } from "features/inventory"

return function(event: StockReleaseDue, context)
  let outcome = call attempt(releaseStock, { reservationId: event.reservationId }, context)
  call recordReleaseOutcome(event, outcome, context)
```
