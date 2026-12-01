---
level: should
fact-type: store-backed-up-by-backup
about:
  role: store
  concept: store
with: []
tightens: null
---

Every **store**'s **backups** are restored on a schedule into a place apart and checked.

## Why

A backup never restored is a hope, and the day it is needed is the day it fails.

## Examples

```text title="Avoid"
orders backups
  taken      nightly
  restored   never
```

```text title="Prefer"
orders backups
  taken      nightly
  restored   every Monday, latest backup,
             into a store apart from
             production
  checked    orders and invoices counted
             against the source; newest
             order within the recovery
             point; a failure alerts
```
