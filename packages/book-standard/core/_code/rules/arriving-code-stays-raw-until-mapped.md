---
level: must
fact-type: code-maps-value
about: {role: from, concept: outside-code}
with: []
tightens: null
---

Every **outside code** that arrives stays its raw **value** until its **total table** maps it.

## Why

A code taken for one of the program's values before the table maps it skips the table, so a value the program does not know passes for one it does.

## Examples

```pseudo title="Avoid"
# shipping/infrastructure/carrier/dtos/tracking-answer.dto
type TrackingAnswer = { status: ShipmentStatus }  # the carrier's "DL", typed as the program's own
```

```pseudo title="Prefer"
# shipping/infrastructure/carrier/dtos/tracking-answer.dto
type TrackingAnswer = { status: CarrierCode }

# shipping/infrastructure/carrier/carrier-status
let status = convertToShipmentStatus(answer.status)
```
