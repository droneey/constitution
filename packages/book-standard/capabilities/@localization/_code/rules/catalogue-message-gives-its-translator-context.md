---
level: should
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: catalogue-message
with: []
tightens: null
---

Every short or ambiguous **catalogue message** carries a **comment** or a context
for its translator.

## Why

A translator shown a lone word, such as Archive, cannot tell a verb from a noun,
and a wrong guess ships a wrong label in that locale — gettext's comments for translators.

## Examples

```pseudo title="Avoid"
# orders/presentation/order-actions.messages
archiveOrder = message("Archive")
```

```pseudo title="Prefer"
# orders/presentation/order-actions.messages
archiveOrder = message("Archive", comment: "Button that moves the order to the archive")
```
