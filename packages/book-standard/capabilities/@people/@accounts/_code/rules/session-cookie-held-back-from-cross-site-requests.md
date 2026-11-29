---
level: must
fact-type: value-holds-value
about: {role: whole, concept: session-cookie}
with: []
tightens: null
---

Every **session cookie** is set `SameSite=Lax` or `Strict`.

## Why

Set so, it rides on no request another site starts but a top-level navigation. A cookie carried on a request another site starts in the background acts for that site.

## Examples

```text title="Avoid"
Set-Cookie: __Host-session=k7Qm2xV9; Path=/; Secure; HttpOnly; SameSite=None
```

```text title="Prefer"
Set-Cookie: __Host-session=k7Qm2xV9; Path=/; Secure; HttpOnly; SameSite=Lax
```
