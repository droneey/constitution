---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: password
with: []
tightens: password-stored-only-hashed
---

Every **password** the **program** verifies is hashed with a salt of its own by Argon2id, or by scrypt where Argon2id is missing, or, where only functions FIPS 140 validates are allowed, by PBKDF2 at the iterations current guidance sets.

## Why

A stolen table of password hashes costs an attacker years where a fast hash costs hours, PBKDF2 is the one such function FIPS 140 validates, and bcrypt is left out because it cuts a password at 72 bytes, which a password of 64 characters can pass — the OWASP Password Storage Cheat Sheet, and FIPS 140.

## Examples

```pseudo title="Avoid"
let stored = bcrypt.hash(password, { cost: 12 })  # cuts at 72 bytes
```

```pseudo title="Prefer"
let stored = argon2id.hash(password, {
  salt: randomSalt(),
  memoryKib: 19456,
  iterations: 2,
  parallelism: 1
})
```
