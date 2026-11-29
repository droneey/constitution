---
level: must
fact-type: code-delivers-event
about: {role: event, concept: stored-change-event}
with: []
tightens: null
---

No **event of a stored change** is promised to arrive only once. Exempt: a **held event**, once the **retries** of what reacts to it ran out or it met a **failure** no **retry** clears.

## Why

An event is handed on at least once, so one promised to arrive once is handed on again after every lost acknowledgement all the same, and the receiver that trusted the promise repeats its effect — the transactional outbox.

## Examples

```text title="Avoid"
orders events
  delivery   exactly once
```

```text title="Prefer"
orders events
  delivery   at least once; every receiver
             idempotent
```
