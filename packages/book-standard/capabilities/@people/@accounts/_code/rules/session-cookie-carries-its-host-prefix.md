---
level: must
fact-type: value-holds-value
about: {role: whole, concept: session-cookie}
with: []
tightens: null
---

Every **session cookie** is named with the prefix that guards it from sibling hosts: `__Host-`, with `Path=/` and no `Domain`, when the **program**'s own tier sets it, or `__Secure-` with the narrowest `Domain` when a **sign-in** service on a sibling host does.

## Why

A cookie without the prefix is replaced by one a sibling host sets.

## Examples

```text title="Avoid"
Set-Cookie: session=k7Qm2xV9; Domain=example.com; Path=/; Secure; HttpOnly; SameSite=Lax
```

```text title="Prefer"
Set-Cookie: __Host-session=k7Qm2xV9; Path=/; Secure; HttpOnly; SameSite=Lax
```
