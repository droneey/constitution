---
level: must
fact-type: value-has-measure
about: {role: value, concept: outside-input}
with: []
tightens: null
---

When **outside input** is decoded or decompressed, it is rejected once its decoded form passes a maximum size the code states for it, before it is parsed.

## Why

A small compressed body that expands without a bound spends memory the sender chooses, though its size on the wire passed every check. The bound differs from one input to another, so the code that decodes each input states its own.

## Examples

```pseudo title="Avoid"
let body = readAtMost(request, MAX_BODY_BYTES)
let json = gunzip(body)
let order = parseJson(json, maxDepth: MAX_JSON_DEPTH)
```

```pseudo title="Prefer"
let body = readAtMost(request, MAX_BODY_BYTES)
let json = gunzip(body, limit: MAX_DECODED_BYTES)
let order = parseJson(json, maxDepth: MAX_JSON_DEPTH)
```
