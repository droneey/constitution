---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: outbox-entry}
with: [people]
tightens: null
---

Every **held event**'s **outbox entry** is handed on again or **given up** by its **operator**'s **command** before the retention period of the **personal data** it holds ends.

## Why

A held entry leaves the store only by its operator's command, so one its operator never reaches keeps the person's data past the date the person was told it was gone.

It builds on `personal-data-kept-no-longer-than-its-retention`.

## Examples

```text title="Avoid"
held outbox entries   hold customers' emails
  retention           30 days
  oldest held         94 days, never alerted
```

```text title="Prefer"
held outbox entries   hold customers' emails
  retention           30 days
  alert               an entry held 20 days
                      pages its operator
  settled             handed on again or given
                      up before day 30
```
