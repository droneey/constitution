---
level: must
fact-type: runtime-entity-has-quality
about: {role: entity, concept: backup}
with: []
tightens: null
---

Every **backup** of a **store** the **program** owns is encrypted at rest.

## Why

A disk, a store snapshot or a backup that leaves the store's control is read by whoever holds it — defence in depth.

## Examples

```text title="Avoid"
orders store     encrypted at rest
orders backups   plain archives
```

```text title="Prefer"
orders store     encrypted at rest
orders backups   encrypted at rest
```
