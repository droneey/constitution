---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: security-primitive
with: []
tightens: null
---

Every **security primitive** comes from the **platform** or a vetted **library**, never from the project's own **code**.

## Why

A home-made primitive, or one from a library nobody vetted, fails silently, and an attacker finds it first.

## Examples

```text title="Avoid"
dependencies:
  fast-aes-gcm: 0.2.1      # one author, never audited
```

```text title="Prefer"
dependencies:
  libsodium: 1.0.20
```
