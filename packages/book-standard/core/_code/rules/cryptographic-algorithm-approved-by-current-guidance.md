---
level: must
fact-type: cryptography-uses-algorithm
about:
  role: cryptography
  concept: cryptography
with: []
tightens: null
---

All **cryptography** uses only the algorithms, modes and key sizes that the current guidance of a recognised standards body approves. It chooses for new data none that this guidance deprecates.

## Why

A vetted library still offers broken algorithms, and data protected by one, or newly protected by one the guidance deprecates though it still allows it for the data it already protects, is open to whoever reads it once it falls — NIST's guidance and OWASP ASVS.

## Examples

```pseudo title="Avoid"
encrypt(invoice, key,
  algorithm: "3DES-CBC")
```

```pseudo title="Prefer"
encrypt(invoice, key,
  algorithm: "AES-256-GCM")
```
