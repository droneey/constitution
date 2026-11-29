---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: security-primitive}
with: []
tightens: null
---

Every **security primitive** comes from the **platform** or a vetted **library**.

## Why

A primitive from a library nobody vetted fails as silently as a home-made one, and an attacker finds it first.

## Examples

```text title="Avoid"
dependencies:
  fast-aes-gcm: 0.2.1      # one author, never audited
```

```text title="Prefer"
dependencies:
  libsodium: 1.0.20
```
