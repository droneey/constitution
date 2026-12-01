---
level: must
fact-type: code-maps-value
about:
  role: from
  concept: outside-code
with: []
tightens: null
---

Every **outside code**, such as a status, is reached through a **total table** to the **program**'s own **values**, which the **type** checker or a check proves complete for every **outside code** the **program** knows.

## Why

Without a total table a value added to the program's copy of the vocabulary falls through to a default nobody chose — the tolerant reader.

## Examples

```pseudo title="Avoid"
# shipping/infrastructure/carrier/carrier-status
function convertToShipmentStatus(code: CarrierCode) -> ShipmentStatus
  if code is "DL" then
    return Delivered

  return InTransit
```

```pseudo title="Prefer"
# shipping/infrastructure/carrier/carrier-status
let statusByCarrierCode: Record<CarrierCode, ShipmentStatus> = {
  "IT": InTransit,
  "DL": Delivered,
  "LS": Lost,
}

function convertToShipmentStatus(code: CarrierCode) -> ShipmentStatus
  return statusByCarrierCode[code]
```
