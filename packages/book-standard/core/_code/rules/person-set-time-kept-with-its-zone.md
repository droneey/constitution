---
level: must
fact-type: value-holds-value
about: {role: whole, concept: person-set-time}
with: []
tightens: null
---

Every **person-set time**, such as a meeting, a departure or an opening hour, is kept as its **wall time** with its place's IANA zone.

## Why

A future time a person sets moves with its zone's rules, which only its wall time and its zone keep.

## Examples

```pseudo title="Avoid"
type Appointment = {
  patientId: PatientId,
  startsAt: Instant,
}
```

```pseudo title="Prefer"
type Appointment = {
  patientId: PatientId,
  startsAt: WallTime,
  zone: TimeZone,
}
```
