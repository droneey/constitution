---
level: must
fact-type: occurrence-causes-occurrence
about:
  role: cause
  concept: webhook
with: []
tightens: null
---

Every **webhook** from a sender that signs nothing is acted on only through what the **program** reads back from the sender. The **program** never acts on the **webhook**'s content.

## Why

Anyone who finds the address can post to it, and only what the program reads back from the sender is the sender's word.

## Examples

```pseudo title="Avoid"
# shipping/application/use-cases/commands/record-shipment-status.use-case
function createRecordShipmentStatus({ shipmentRepository })
  return function(input, context)
    let shipment = await shipmentRepository.find(input.shipmentId, context)
    let tracked = track(shipment, input.status)  # the status is the poster's word

    await shipmentRepository.save(tracked.shipment, [tracked.event], context)
```

```pseudo title="Prefer"
# shipping/application/use-cases/commands/sync-shipment.use-case
function createSyncShipment({ shipmentRepository, carrier })
  return function(input, context)
    let shipment = await shipmentRepository.find(input.shipmentId, context)
    let status = await carrier.findStatus(shipment.carrierShipmentId, context)
    let tracked = track(shipment, status)

    await shipmentRepository.save(tracked.shipment, [tracked.event], context)
```
