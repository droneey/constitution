---
level: must
fact-type: value-interpreted-under-ambient-value
about: {role: value, concept: instant}
with: []
tightens: time-never-read-in-the-machines-zone
---

Every **instant** the **program** shows a **person** is shown in that reader's time zone. Where that zone is unknown, it is shown in UTC, named as such. Exempt: a **person-set time**.

## Why

An instant shown in the server's zone names a different hour to every reader elsewhere, and one shown in a guessed zone, or in UTC without its name, is read as an hour that never was.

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
