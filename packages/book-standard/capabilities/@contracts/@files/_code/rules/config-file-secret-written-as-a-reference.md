---
level: must
fact-type: value-holds-value
about:
  role: part
  concept: secret
with: []
tightens: null
---

Every **secret** in the **config file** is written as a **secret reference**, never as its **value**. The **secret reference** points to an **environment variable**, to a file its **host** mounts, or to a **secret** **store** the **program** reads. It is resolved when the **file** is read, never at its first use. A read that finds several missing fails naming every one of them, never the first alone.

## Why

A secret written as its value leaks wherever the file goes, and a reference resolved at its first use fails mid-run after part of the work is done — fail fast.

## Examples

```text title="Avoid"
database:
  host: db.example.com
  password: <the password itself>
```

```text title="Prefer"
database:
  host: db.example.com
  password:
    env: ORDERS_DATABASE_PASSWORD
```
