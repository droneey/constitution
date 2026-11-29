---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: histogram}
with: []
tightens: null
---

Every **duration** **histogram**'s bucket bounds are set by the project around the latency bounds its **work** is held to. Such bounds include the **duration** a **service level objective** names. Exempt: a **histogram** whose buckets scale by themselves to the **values** it records, such as an exponential **histogram**.

## Why

Buckets set far from the bounds that matter cannot tell a request just within them from one just past, so the share served in time is read off the wrong bucket.

## Examples

```pseudo title="Avoid"
let checkoutDuration = meter.histogram("checkout.duration", {
  unit: "s",
  buckets: [1, 5, 10, 30]  # the objective's 0.3 s falls inside the first bucket
})
```

```pseudo title="Prefer"
# Why: the objective holds 95% of check-outs within 0.3 s
let checkoutDuration = meter.histogram("checkout.duration", {
  unit: "s",
  buckets: [0.05, 0.1, 0.2, 0.3, 0.5, 1, 2.5]
})
```
