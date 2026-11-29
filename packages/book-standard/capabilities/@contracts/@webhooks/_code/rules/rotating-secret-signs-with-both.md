---
level: must
fact-type: call-carries-value
about: {role: call, concept: webhook}
with: []
tightens: null
---

While a **receiving endpoint**'s **secret** or signing key rotates, every **webhook** to it is signed with the old and the new one. Its `webhook-signature` lists both signatures, separated by a space.

## Why

A webhook signed with only the new secret or key during a rotation fails at every receiver that still holds the old secret or public key.

## Examples

```pseudo title="Avoid"
function buildSignatureHeader(endpoint, id, timestamp, body)
  return "v1," + hmacBase64(endpoint.newestSecret, id + "." + timestamp + "." + body)
```

```pseudo title="Prefer"
function buildSignatureHeader(endpoint, id, timestamp, body)
  return endpoint.activeSecrets
    .map(secret => "v1," + hmacBase64(secret, id + "." + timestamp + "." + body))
    .join(" ")
```
