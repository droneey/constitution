---
level: should
fact-type: function-fails-with-failure
about: {role: function, concept: read}
with: []
tightens: null
---

Every **read** of the **config file** that finds **secret references** missing fails naming every one of them, never the first alone.

## Why

A failure that names one missing secret reference at a time takes a run per secret reference to fix.

## Examples

```text title="Avoid"
$ deploy --config deploy.yaml
error: secret ORDERS_DATABASE_PASSWORD is not set
```

```text title="Prefer"
$ deploy --config deploy.yaml
error: 3 secret references are missing
  database.password    env ORDERS_DATABASE_PASSWORD
  upload.token         env UPLOAD_TOKEN
  smtp.password        file /run/secrets/smtp
```
