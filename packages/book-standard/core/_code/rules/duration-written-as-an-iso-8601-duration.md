---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: duration
with: []
tightens: null
---

Every **duration** in **machine text** is an ISO 8601 **duration**, such as `PT90S`, never a bare number. Exempt: a **duration** whose form an **outside format** fixes, and a **duration** written as a number in a field whose **name** carries its unit, such as `timeoutSeconds`.

## Why

A duration written as a bare number hides its unit, so its reader takes seconds for milliseconds — ISO 8601.

## Examples

```text title="Avoid"
{ "reservationId": "res-3", "holdFor": 900 }
```

```text title="Prefer"
{ "reservationId": "res-3", "holdFor": "PT15M" }
```
