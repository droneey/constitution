---
level: must
fact-type: parse-reads-shape
about: {role: shape, concept: shape}
with: []
tightens: null
---

Every **shape** another party owns is parsed tolerantly.

## Why

A strict parse of another party's shape breaks on the first field that party adds, though nothing the program reads changed — a tolerant reader.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/carrier/dtos/tracking-answer.dto
let carrierTrackingAnswer = strictObject({
  trackingNumber: String,
  statusCode: String,
})
```

```pseudo title="Prefer"
# orders/infrastructure/carrier/dtos/tracking-answer.dto
let carrierTrackingAnswer = looseObject({
  trackingNumber: String,
  statusCode: String,
})
```
