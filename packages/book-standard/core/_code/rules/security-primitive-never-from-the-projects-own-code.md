---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: security-primitive}
with: []
tightens: null
---

No **security primitive** comes from the project's own **code**.

## Why

A home-made primitive fails silently, and an attacker finds it first.

## Examples

```pseudo title="Avoid"
# shared/crypto/aes-gcm
function encryptAesGcm(plaintext, key, nonce)  # the project's own AES-GCM
  ...
```

```pseudo title="Prefer"
let sealed = vettedCrypto.encrypt(plaintext, key, algorithm: "AES-256-GCM")
```
