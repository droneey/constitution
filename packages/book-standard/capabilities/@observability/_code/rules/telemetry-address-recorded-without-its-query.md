---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: address}
with: []
tightens: null
---

Every **address** a **telemetry signal** records is recorded without its query.

## Why

Instrumentation records the full address by default, and a token or a key in its query then reaches every trace and log that holds it.

## Examples

```pseudo title="Avoid"
span.setAttribute("url.full", request.url)  # "/reset?token=..." in every trace
```

```pseudo title="Prefer"
span.setAttribute("url.full", stripQuery(request.url))
```
