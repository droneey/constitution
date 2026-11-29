---
level: must
fact-type: value-holds-value
about: {role: whole, concept: person-set-time}
with: []
tightens: null
---

Every **person-set time** in **machine text** is read by its zone and its **wall time**, which win over its offset, and an offset that disagrees with them makes the **time** inconsistent. Exempt: a **person-set time** whose form an **outside format** fixes.

## Why

A time a person set, read by its offset, moves when its zone's rules change, though the person meant the wall time — RFC 9557, section 3.4.

## Examples

```pseudo title="Avoid"
let startsAt = Instant.parse("2026-10-15T10:00:00+03:00[Europe/Kyiv]")
# read by its offset: moves when Kyiv's rules change
```

```pseudo title="Prefer"
let startsAt = ZonedTime.parse("2026-10-15T10:00:00+03:00[Europe/Kyiv]",
  { onOffsetMismatch: Reject })
```
