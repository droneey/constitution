---
level: must
fact-type: cryptography-uses-algorithm
about:
  role: cryptography
  concept: key-agreement
with: []
tightens: null
---

While both its sides support a hybrid exchange with a post-quantum algorithm, every **key agreement** uses one, every one the **program** sets up among them, such as an encrypted connection's, an encrypted channel's or a sealed envelope's. Exempt: a **key agreement** under a profile that requires pure ML-KEM, such as CNSA 2.0.

## Why

Traffic recorded today is decrypted once a quantum computer can break the classical exchange, which NIST deprecates by 2030, and the hybrid keeps the classical half's strength should the new algorithm fall, while a profile that requires pure ML-KEM, as CNSA 2.0 does, has weighed that risk for its own systems — NIST's guidance and CNSA 2.0.

## Examples

```text title="Avoid"
TLS key-agreement groups: X25519
```

```text title="Prefer"
TLS key-agreement groups: X25519MLKEM768, X25519
```
