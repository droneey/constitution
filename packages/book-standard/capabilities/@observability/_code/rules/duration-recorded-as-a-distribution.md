---
level: should
fact-type: value-held-in-runtime-entity
about: {role: value, concept: duration}
with: []
tightens: null
---

Every **duration** a **metric** records is recorded as a **histogram**.

## Why

A duration recorded as a single number, such as an average or the last value, loses its tail, and no percentile can be read from it afterwards.

## Examples

```pseudo title="Avoid"
let checkoutDuration = meter.gauge("checkout.duration.average", { unit: "s" })
```

```pseudo title="Prefer"
let checkoutDuration = meter.histogram("checkout.duration", { unit: "s" })
```
