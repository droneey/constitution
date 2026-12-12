---
level: must
fact-type: parse-reads-shape
about:
  role: shape
  concept: shape
with: []
tightens: null
---

Every **shape** another party owns, and every **shape written across versions**,
is parsed tolerantly.
It holds for a stored record or a message between the **program**'s instances alike.

## Why

A strict parse of a shape another writer extends, another party or a newer version of the program,
breaks on the first field that writer adds, though nothing the program reads changed,
and during a deploy or a rollback for a shape two versions write — a tolerant reader.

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
