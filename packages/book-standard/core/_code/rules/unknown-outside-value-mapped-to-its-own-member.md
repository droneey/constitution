---
level: must
fact-type: code-maps-value
about:
  role: from
  concept: outside-code
with: []
tightens: null
---

Every unknown **outside code** whose party may extend its vocabulary maps to the **program**'s
**member** for the unknown, never failing the read.

## Why

A value the party adds fails every read that meets it,
though the program could have carried it as unknown.

## Examples

```pseudo title="Avoid"
function convertToShipmentStatus(code)
  if code in statusByCarrierCode then
    return statusByCarrierCode[code]

  throw new UnknownCarrierCodeError({ code })
```

```pseudo title="Prefer"
function convertToShipmentStatus(code)
  if code in statusByCarrierCode then
    return statusByCarrierCode[code]

  return ShipmentStatus.Unknown
```
