---
level: must
fact-type: value-interpreted-under-ambient-value
about:
  role: value
  concept: instant
with: []
tightens: time-never-read-in-the-machines-zone
---

Every **instant** the **program** shows a **person** is shown in its reader's zone,
and every **person-set time** in its place's zone.
Where the reader's zone is unknown, an **instant** is shown in UTC, named as such.
A **person-set time** names its zone wherever that zone is not its reader's.

## Why

An instant shown in the server's zone names a different hour to every reader elsewhere,
and one shown in a guessed zone, or in UTC without its name, is read as an hour that never was,
while a departure shown in the reader's zone gives the hour at home, not at the gate,
and one shown without its zone to a reader elsewhere is read in the reader's own.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order
let placedAt = formatDateTime(order.placedAt, { locale: reader.locale })  # the server's zone
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/show-order
let placedAt = formatDateTime(order.placedAt, {
  locale: reader.locale,
  zone: reader.zone ?? utc,
  showZone: reader.zone is <absent>
})
```
