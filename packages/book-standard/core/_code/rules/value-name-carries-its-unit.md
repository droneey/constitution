---
level: should
fact-type: name-conveys-meaning
about:
  role: name
  concept: name
with: []
tightens: null
---

While a number's **type** does not carry its unit of measure, the number's **name** carries it.

## Why

A number without its unit of measure is read in the wrong one sooner or later, and the bug looks like correct code.

## Examples

```pseudo title="Avoid"
let paymentTimeout = 30
let maxUploadSize = 10485760

chargeCard(card, paymentTimeout)
```

```pseudo title="Prefer"
let paymentTimeoutSeconds = 30
let maxUploadSizeBytes = 10485760

chargeCard(card, paymentTimeoutSeconds)
```
