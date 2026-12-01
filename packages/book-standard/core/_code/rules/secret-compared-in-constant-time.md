---
level: must
fact-type: code-compares-value
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** is compared in **constant** time, over **digests** of both sides where their lengths may differ.

## Why

A comparison that stops at the first difference tells an attacker, by its timing, how much of a guess was right.

## Examples

```pseudo title="Avoid"
if request.signature == hmacSha256(webhookSecret, request.body) then
  acceptWebhook(request)
```

```pseudo title="Prefer"
let expected = hmacSha256(webhookSecret, request.body)

if constantTimeEquals(request.signature, expected) then
  acceptWebhook(request)
```
