---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: token
with: []
tightens: null
---

Every **token**, nonce or **identifier** that guards **access** comes from a cryptographic random source.

## Why

A value from a predictable source is guessed, and whoever guesses it holds the access it guards.

## Examples

```pseudo title="Avoid"
let resetToken = toHex(randomNumber() * readTime().epochMillis)
```

```pseudo title="Prefer"
let resetToken = cryptographicRandomBase64Url(TOKEN_BYTES)
```
