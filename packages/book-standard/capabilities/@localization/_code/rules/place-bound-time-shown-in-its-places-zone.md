---
level: must
fact-type: value-interpreted-under-ambient-value
about: {role: value, concept: person-set-time}
with: []
tightens: null
---

Every **person-set time** is shown in its place's zone. It names that zone wherever it is not its reader's.

## Why

A departure shown in the reader's zone gives the hour at home, not at the gate, and the traveller misses it, while one shown without its zone to a reader elsewhere is read in the reader's own.

## Examples

```pseudo title="Avoid"
# bookings/presentation/bindings/queries/show-flight
let departs = formatDateTime(flight.departsAt, {
  locale: reader.locale,
  zone: reader.zone  # the hour at home, not at the gate
})
```

```pseudo title="Prefer"
# bookings/presentation/bindings/queries/show-flight
let departs = formatDateTime(flight.departsAt, {
  locale: reader.locale,
  zone: flight.origin.zone,
  showZone: flight.origin.zone != reader.zone
})
```
