---
level: must
fact-type: value-holds-value
about: {role: whole, concept: person-set-time}
with: []
tightens: person-set-time-kept-with-its-zone
---

Every **person-set time** is kept as a `datetime` of its **wall time** with its place's `zoneinfo.ZoneInfo`, never converted to UTC or to a fixed offset.

## Why

A time converted to UTC or to a fixed offset when it is kept stays put when its zone's rules change, so the meeting the person set at ten moves to nine or eleven.

## Examples

```py title="Avoid"
def book_delivery_slot(day: date, start: time, zone: ZoneInfo) -> DeliverySlot:
    starts_at = datetime.combine(day, start, tzinfo=zone).astimezone(UTC)
    return DeliverySlot(starts_at=starts_at)
```

```py title="Prefer"
def book_delivery_slot(day: date, start: time, zone: ZoneInfo) -> DeliverySlot:
    starts_at = datetime.combine(day, start, tzinfo=zone)
    return DeliverySlot(starts_at=starts_at)
```
