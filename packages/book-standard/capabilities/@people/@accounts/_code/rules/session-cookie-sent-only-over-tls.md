---
level: must
fact-type: value-holds-value
about: {role: whole, concept: session-cookie}
with: []
tightens: null
---

Every **session cookie** is set `Secure`.

## Why

A cookie sent over plain HTTP is read by whoever watches the network.

## Examples

```text title="Avoid"
Set-Cookie: session=k7Qm2xV9; Path=/; HttpOnly; SameSite=Lax
```

```text title="Prefer"
Set-Cookie: __Host-session=k7Qm2xV9; Path=/; Secure; HttpOnly; SameSite=Lax
```
