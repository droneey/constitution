---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reacher
  concept: code
with: []
tightens: null
---

All new **code** uses only forms nothing marks deprecated. It calls nothing a **dependency** or the **program** marks deprecated, and uses no form deprecated in favour of another. Nor does it use a form its maker marks legacy or announces it will deprecate.

## Why

New code on a deprecated form breaks when a later release removes it, and two spellings of one thing double what a reader has to know.

## Examples

```pseudo title="Avoid"
payments.charge(card, total)  # deprecated in payments 3.2 for createCharge
```

```pseudo title="Prefer"
payments.createCharge(card, total)
```
