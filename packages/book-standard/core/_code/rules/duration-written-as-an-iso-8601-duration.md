---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: duration
with: []
tightens: null
---

Every **duration** in **machine text** carries its unit, never as a bare number.
It is an ISO 8601 **duration**, such as `PT90S`,
or a number in a field whose **name** carries its unit, such as `timeoutSeconds`.
Exempt: a **duration** whose form an **outside format** fixes.

## Why

A duration written as a bare number hides its unit, so its reader takes seconds for milliseconds —
ISO 8601.

## Examples

```text title="Avoid"
{ "reservationId": "res-3", "holdFor": 900 }
```

```text title="Prefer"
{ "reservationId": "res-3", "holdFor": "PT15M" }
```
