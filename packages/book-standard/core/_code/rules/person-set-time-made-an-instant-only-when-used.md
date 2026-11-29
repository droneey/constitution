---
level: must
fact-type: code-maps-value
about: {role: from, concept: person-set-time}
with: []
tightens: null
---

Every **person-set time** becomes an **instant** only when it is used, never ahead of its use.

## Why

An instant worked out ahead of its use keeps the zone's rules of the day it was worked out, so a later change to those rules moves the time the person set.

## Examples

```pseudo title="Avoid"
function book(slot)
  return Appointment({
    startsAt: slot.startsAt,
    zone: slot.zone,
    remindAt: convertToInstant(slot.startsAt, slot.zone) - REMINDER_LEAD,
  })
```

```pseudo title="Prefer"
function book(slot)
  return Appointment({ startsAt: slot.startsAt, zone: slot.zone })

function computeReminderInstant(appointment)
  return convertToInstant(appointment.startsAt, appointment.zone) - REMINDER_LEAD
```
