---
level: must
fact-type: code-holds-occurrence-for-participant
about:
  role: held
  concept: saga-step
with: []
tightens: null
---

Every **saga's step** held for its **operator** is revived or **given up** by its **operator**'s **command** before the retention period of the **personal data** it holds ends.

## Why

A held step leaves the store only by its operator's command, so one its operator never reaches keeps the person's data past the date the person was told it was gone.

It builds on `personal-data-kept-no-longer-than-its-retention`.

## Examples

```text title="Avoid"
held saga steps      hold customers' emails
  retention          30 days
  oldest held        94 days, never alerted
```

```text title="Prefer"
held saga steps      hold customers' emails
  retention          30 days
  alert              a step held 20 days
                     pages its operator
  settled            revived or given up
                     before day 30
```
