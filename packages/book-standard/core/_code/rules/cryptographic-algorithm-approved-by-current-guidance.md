---
level: must
fact-type: cryptography-uses-algorithm
about: {role: cryptography, concept: cryptography}
with: []
tightens: null
---

All **cryptography** uses only the algorithms, modes and key sizes that the current guidance of a recognised standards body approves.

## Why

A vetted library still offers broken algorithms, and data protected by one is open to whoever reads it later — NIST's guidance and OWASP ASVS.

## Examples

```pseudo title="Avoid"
encrypt(invoice, key,
  algorithm: "3DES-CBC")
```

```pseudo title="Prefer"
encrypt(invoice, key,
  algorithm: "AES-256-GCM")
```
