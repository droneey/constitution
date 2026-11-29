---
level: must
fact-type: cryptography-uses-algorithm
about: {role: cryptography, concept: cryptography}
with: []
tightens: null
---

No **cryptography** chooses for new data an algorithm, a mode or a key size that the current guidance of a recognised standards body deprecates.

## Why

An algorithm the guidance deprecates is still allowed for the data it already protects, and data newly protected by it is open to whoever reads it once it falls — NIST's guidance and OWASP ASVS.

## Examples

```pseudo title="Avoid"
# the guidance deprecates SHA-1 for new signatures
let signature = sign(invoice, key, hash: "SHA-1")
```

```pseudo title="Prefer"
let signature = sign(invoice, key, hash: "SHA-256")
```
