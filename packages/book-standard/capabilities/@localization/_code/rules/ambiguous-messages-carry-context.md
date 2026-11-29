---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: catalogue-message}
with: []
tightens: null
---

Every short or ambiguous **catalogue message** carries a **comment** or a context for its translator.

## Why

"Open" is a verb or an adjective; a translator who cannot see the screen guesses.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order.messages
let open = "Open"
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/show-order.messages
let openOrder = message("Open", { context: "button: opens the order's page" })
let orderIsOpen = message("Open", { context: "status: the order is not yet paid" })
```
