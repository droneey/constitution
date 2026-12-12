---
level: must
fact-type: value-written-in-artefact
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** that reached a **version-control commit** has leaked.
It stays leaked once a later **version-control commit** removes it
or the **repository history** is rewritten.

## Why

Every clone made before the removal or the rewrite still holds the secret,
and the rewrite only hides that it leaked.

## Examples

```text title="Avoid"
c3  chore: Add payment settings   (holds PAYMENTS_KEY)
d4  chore: Remove the payment key

PAYMENTS_KEY: still in use
```

```text title="Prefer"
c3  chore: Add payment settings   (holds PAYMENTS_KEY)
d4  chore: Remove the payment key

PAYMENTS_KEY: revoked, a new key issued
```
