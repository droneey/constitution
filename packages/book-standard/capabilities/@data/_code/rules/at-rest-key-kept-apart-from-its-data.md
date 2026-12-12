---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** that encrypts at rest the data of a **store** the **program** owns
or its **backups**, such as a key, is kept apart from what it encrypts.

## Why

A key that leaves with the disk,
the store snapshot or the backup it encrypts opens it for whoever holds them.

## Examples

```text title="Avoid"
backups/orders/
├── 2026-11-07.archive.enc
└── backup.key
```

```text title="Prefer"
backups/orders/
└── 2026-11-07.archive.enc   key: key-service/shop-backups/orders

key-service/shop-backups/orders   held by the key service,
                                  used only by the backup job
```
