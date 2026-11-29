---
level: must
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: output}
with: []
tightens: null
---

No **output** of the **program** holds a **secret**. Exempt: the one **answer** whose purpose is to hand a new **secret** to its owner, and a URL that carries a single-use or short-lived **token** made for it, such as a reset **link**'s or a signed **address**'s.

## Why

Output is copied to places with weaker access than the data it came from, and a URL is logged by every proxy and browser it passes.

## Examples

```pseudo title="Avoid"
log.error("payment refused", {
  paymentId: payment.id,
  apiKey: config.paymentsApiKey
})
```

```pseudo title="Prefer"
log.error("payment refused", {
  paymentId: payment.id
})
```
