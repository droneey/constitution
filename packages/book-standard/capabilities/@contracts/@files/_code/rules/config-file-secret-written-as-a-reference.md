---
level: must
fact-type: value-holds-value
about: {role: part, concept: secret}
with: []
tightens: null
---

Every **secret** in the **config file** is written as a **secret reference**, never as its **value**. The **secret reference** points to an **environment variable**, to a file its **host** mounts, or to a **secret** **store** the **program** reads.

## Why

A secret written as its value leaks wherever the file goes (a commit, a message, a review) so the file can no longer be shared.

## Examples

```text title="Avoid"
database:
  host: db.example.com
  password: <the password itself>
```

```text title="Prefer"
database:
  host: db.example.com
  password: { env: ORDERS_DATABASE_PASSWORD }
```
