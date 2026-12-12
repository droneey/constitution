---
level: must
fact-type: activity-acts-on-runtime-entity
about:
  role: target
  concept: leaked-secret
with: []
tightens: null
---

Every **leaked secret** is rotated at once, wherever it leaked, such as into the **repository**,
a log or a message.

## Why

A leaked secret is compromised whether or not the leak is undone,
and stays usable until it is rotated.

## Examples

```text title="Avoid"
14:02  API key pushed in a commit
14:10  commit reverted; done
```

```text title="Prefer"
14:02  API key pushed in a commit
14:05  key revoked, a new one
       issued
14:20  the key's access log for
       14:02–14:05 checked: no
       caller but ours
```
