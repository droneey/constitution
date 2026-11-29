---
level: must
fact-type: value-holds-value
about: {role: whole, concept: session-cookie}
with: []
tightens: null
---

Every **session cookie** is set `HttpOnly`.

## Why

A cookie a script can read is taken by the first script injected into the page.

## Examples

```text title="Avoid"
Set-Cookie: __Host-session=k7Qm2xV9; Path=/; Secure; SameSite=Lax
```

```text title="Prefer"
Set-Cookie: __Host-session=k7Qm2xV9; Path=/; Secure; HttpOnly; SameSite=Lax
```
