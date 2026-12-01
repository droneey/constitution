---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: person-set-time
with: []
tightens: null
---

Every **person-set time** is kept as its **wall time** with its place's IANA zone. It holds for a meeting, a departure or an opening hour. It becomes an **instant** only when it is used, never ahead of its use. In **machine text** it carries its **wall time** and its IANA zone, never an **instant** alone. It is written there as an RFC 9557 date-time with the zone in brackets, such as `2026-10-15T10:00:00+03:00[Europe/Kyiv]`, or as a **wall time** beside a field of its zone. It is read there by its zone and its **wall time**, which win over its offset, and an offset that disagrees with them makes the **time** inconsistent. Exempt: from the last three sentences, a **person-set time** whose form an **outside format** fixes.

## Why

A future time a person sets moves with its zone's rules, which only its wall time and its zone keep, so one written as an instant alone, or read by its offset, moves when those rules change, though the person meant the wall time, and a zone written in a form of its own is read by no other program as a zone, so its reader keeps the offset and loses what the person meant — RFC 9557, section 3.4.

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
