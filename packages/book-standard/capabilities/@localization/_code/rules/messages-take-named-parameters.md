---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: catalogue-message}
with: []
tightens: null
---

Every **catalogue message** takes its **values** as named **message parameters** inside it.

## Why

A parameter known only by its position gives the translator no clue what it holds, and a language that orders it otherwise moves the wrong value.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order.messages
let lineAdded = "{0} added {1}"
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/show-order.messages
let lineAdded = "{customerName} added {productName}"
```
