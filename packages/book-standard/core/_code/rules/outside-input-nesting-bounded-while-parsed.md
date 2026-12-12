---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: outside-input
with: []
tightens: null
---

All **outside input** is rejected past a number of levels of nesting the code states for it,
while it is parsed.

## Why

A parser handed nesting of any depth exhausts its stack
or its memory on input small enough to pass every bound of size.
The bound differs from one input to another, so the code that parses each input states its own.

## Examples

```pseudo title="Avoid"
let body = readAtMost(request, MAX_BODY_BYTES)
let order = parseJson(body)
```

```pseudo title="Prefer"
let body = readAtMost(request, MAX_BODY_BYTES)
let order = parseJson(body, maxDepth: MAX_JSON_DEPTH)
```
