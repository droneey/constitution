---
level: must
fact-type: runtime-entity-has-quality
about:
  role: entity
  concept: store
with: []
tightens: null
---

Every **store** the **program** owns, and every **backup** of one, is encrypted at rest.

## Why

A disk, a store snapshot or a backup that leaves the store's control is read by whoever holds it — defence in depth.

## Examples

```text title="Avoid"
orders store     plain on disk
```

```text title="Prefer"
orders store     encrypted at rest
```
