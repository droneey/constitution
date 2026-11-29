---
level: must
fact-type: value-built-by-code
about: {role: value, concept: call-handle}
with: []
tightens: null
---

Every **call handle** comes from a cryptographic random source.

## Why

A handle that can be guessed lets anyone follow, or act on, the work of the caller who got it.

## Examples

```pseudo title="Avoid"
function createExportHandle()
  return "exp_" + exportSequence.next()
```

```pseudo title="Prefer"
function createExportHandle()
  return "exp_" + base32(cryptoRandomBytes(16))
```
