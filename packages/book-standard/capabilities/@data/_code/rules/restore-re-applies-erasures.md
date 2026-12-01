---
level: must
fact-type: occurrence-causes-occurrence
about:
  role: cause
  concept: restore
with:
- people
tightens: null
---

Every **restore** of a **backup** of a **store** the **program** owns re-applies every erasure made since the **backup** was taken, such as one a **request about a person's data** asked for.

## Why

A restore that skips them brings back the data of every person who asked for it to be gone.

## Examples

```text title="Avoid"
restore customers from 2026-11-01
  1  load the backup
  2  open the store to traffic
```

```text title="Prefer"
restore customers from 2026-11-01
  1  load the backup
  2  re-apply every erasure logged
     since 2026-11-01
  3  open the store to traffic
```
