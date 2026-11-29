---
level: must
fact-type: value-has-type
about: {role: value, concept: instant}
with: []
tightens: null
---

Every **instant** is a **type** of its own, kept apart from a **calendar date** and a **wall time**.

## Why

A date or a wall time taken for an instant, or an instant taken for one of them, moves with the zone it is read in.

## Examples

```pseudo title="Avoid"
type Invoice = {
  issuedAt: CalendarDate,
  dueOn: Instant,
}
```

```pseudo title="Prefer"
type Invoice = {
  issuedAt: Instant,
  dueOn: CalendarDate,
}
```
