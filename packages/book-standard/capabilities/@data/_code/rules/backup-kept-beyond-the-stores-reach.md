---
level: must
fact-type: store-backed-up-by-backup
about:
  role: backup
  concept: backup
with: []
tightens: null
---

Every **backup** is kept where a fault or an attacker of the **store** it copies cannot reach it.

## Why

A backup in reach of what destroyed the store goes with it.

## Examples

```text title="Avoid"
orders store     account shop-production
orders backups   account shop-production,
                 same region,
                 deletable by the store's
                 admin credential
```

```text title="Prefer"
orders store     account shop-production
orders backups   account shop-backups,
                 another region,
                 write-once for 35 days,
                 deletable by no credential
                 of shop-production
```
