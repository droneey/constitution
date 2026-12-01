---
level: must
fact-type: value-has-type
about:
  role: value
  concept: instant
with: []
tightens: null
---

Every **instant** is an exact **time**, in UTC or carrying its offset, never a **time** without one. It is a **type** of its own, kept apart from a **calendar date** and a **wall time**.

## Why

A time without its offset names a different moment on each machine, and a date or a wall time taken for an instant, or an instant taken for one of them, moves with the zone it is read in.

## Examples

```pseudo title="Avoid"
let paidAt = Instant.parse("2026-10-18T09:30:00")
```

```pseudo title="Prefer"
let paidAt = Instant.parse("2026-10-18T09:30:00Z")
```
