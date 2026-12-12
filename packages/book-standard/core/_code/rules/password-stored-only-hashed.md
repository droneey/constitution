---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: password
with: []
tightens: null
---

Every **password** the **program** verifies is stored only by a password-hashing **function**.

## Why

A password stored any other way is read or cracked by whoever reaches the store,
and reused against its owner's other accounts.

## Examples

```pseudo title="Avoid"
let user = User.register({ email, passwordDigest: sha256(password) })
```

```pseudo title="Prefer"
let user = User.register({ email, passwordHash: argon2id.hash(password) })
```
