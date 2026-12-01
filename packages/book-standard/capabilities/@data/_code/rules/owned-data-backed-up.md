---
level: must
fact-type: store-backed-up-by-backup
about:
  role: store
  concept: store
with: []
tightens: null
---

Every **store** the **program** owns whose data is held nowhere else is backed up often enough that a fault loses no more **writes** than the recovery point stated for it allows.

## Why

Data with no other copy is gone for good when a fault destroys it after the last backup, while a projection or a cache is built again from its source. The recovery point differs from one store to another, so it is stated for each store.

## Examples

```text title="Avoid"
store            orders
recovery point   15 minutes
backups          full, nightly at 02:00
```

```text title="Prefer"
store            orders
recovery point   15 minutes
backups          full, nightly at 02:00
                 write log shipped
                 every 5 minutes
```
