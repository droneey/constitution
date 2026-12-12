---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: session-cookie
with: []
tightens: null
---

Every **session cookie** is set `Secure`, `HttpOnly` and `SameSite=Lax` or `Strict`,
under its host prefix.
That prefix is `__Host-`, with `Path=/` and no `Domain`,
when the **program**'s own tier sets the **session cookie**,
or `__Secure-` with the narrowest `Domain` when a **sign-in** service on a sibling host does.

## Why

A session cookie is the session, and each guard it lacks hands it to someone else:
one sent over plain HTTP is read by whoever watches the network,
one a script can read is taken by the first script injected into the page,
one carried on a request another site starts in the background acts for that site,
as `SameSite` lets it ride on no such request but a top-level navigation,
and one without the prefix is replaced by one a sibling host sets —
the OWASP Session Management Cheat Sheet.

## Examples

```text title="Avoid"
Set-Cookie: __Host-session=k7Qm2xV9; Path=/; Secure; SameSite=Lax
```

```text title="Prefer"
Set-Cookie: __Host-session=k7Qm2xV9; Path=/; Secure; HttpOnly; SameSite=Lax
```
