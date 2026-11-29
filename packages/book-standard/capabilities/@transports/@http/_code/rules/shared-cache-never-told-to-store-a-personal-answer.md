---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: shared-cache}
with: [accounts]
tightens: null
---

No **shared cache** in front of the server is given a rule that stores an **answer** shaped by its caller, such as by the caller's **session**. Such a cache is a content delivery network's or a proxy's, for one.

## Why

A rule of the shared cache that overrides the answer's own directive keeps one caller's answer and serves it to the next.

## Examples

```text title="Avoid"
cache rules
  /me/*        cache 5 min, ignore Cache-Control
  /catalogue/* cache 5 min
```

```text title="Prefer"
cache rules
  /me/*        bypass
  /catalogue/* cache 5 min
```
