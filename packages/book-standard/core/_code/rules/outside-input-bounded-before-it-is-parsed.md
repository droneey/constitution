---
level: must
fact-type: value-has-measure
about: {role: value, concept: outside-input}
with: []
tightens: null
---

All **outside input** is rejected past a maximum size the code states for it, before it is read whole or parsed.

## Why

A parser handed input of any size spends memory and time the sender chooses. The bound differs from one input to another, a request's body from an uploaded file, so the code that reads each input states its own.

## Examples

```pseudo title="Avoid"
let body = readAll(request)
let json = gunzip(body, limit: MAX_DECODED_BYTES)
let order = parseJson(json, maxDepth: MAX_JSON_DEPTH)
```

```pseudo title="Prefer"
let body = readAtMost(request, MAX_BODY_BYTES)
let json = gunzip(body, limit: MAX_DECODED_BYTES)
let order = parseJson(json, maxDepth: MAX_JSON_DEPTH)
```
