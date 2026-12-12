---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: composition-module
with: []
tightens: null
---

Every **composition module** translates between the **features**' vocabularies,
as one **feature**'s status into another's
or a **failure** of a **feature** it acts on into one of its own,
only through **translation tables**.

## Why

A translation that is not total takes a value a feature adds into a case nobody chose.

## Examples

```pseudo title="Avoid"
# composition/order-tracking/infrastructure/shipping/tracking.adapter
function convertToTrackingStatus(status: ShipmentStatus)
  switch status
    case InTransit: return TrackingStatus.OnItsWay
    case Delivered: return TrackingStatus.Arrived
    default: return TrackingStatus.Preparing
```

```pseudo title="Prefer"
# composition/order-tracking/infrastructure/shipping/tracking.adapter
let trackingStatusByShipmentStatus: Table<ShipmentStatus, TrackingStatus> = {
  Labelled: TrackingStatus.Preparing,
  InTransit: TrackingStatus.OnItsWay,
  Delivered: TrackingStatus.Arrived,
  Lost: TrackingStatus.Delayed,
}

function convertToTrackingStatus(status: ShipmentStatus)
  return trackingStatusByShipmentStatus[status]
```
