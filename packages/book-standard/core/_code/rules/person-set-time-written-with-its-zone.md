---
level: must
fact-type: value-holds-value
about: {role: whole, concept: person-set-time}
with: []
tightens: null
---

Every **person-set time** in **machine text** carries its **wall time** and its IANA zone, never an **instant** alone. It is written as an RFC 9557 date-time with the zone in brackets, such as `2026-10-15T10:00:00+03:00[Europe/Kyiv]`, or as a **wall time** beside a field of its zone. Exempt: a **person-set time** whose form an **outside format** fixes.

## Why

A time a person set, written as an instant alone, moves when its zone's rules change, though the person meant the wall time, and a zone written in a form of its own is read by no other program as a zone, so its reader keeps the offset and loses what the person meant — RFC 9557.

## Examples

```text title="Avoid"
{ "appointmentId": "apt-12", "startsAt": "2026-10-15T07:00:00Z" }
```

```text title="Avoid"
{ "appointmentId": "apt-12", "startsAt": "2026-10-15 10:00 Europe/Kyiv" }
```

```text title="Prefer"
{ "appointmentId": "apt-12", "startsAt": "2026-10-15T10:00:00+03:00[Europe/Kyiv]" }
```
