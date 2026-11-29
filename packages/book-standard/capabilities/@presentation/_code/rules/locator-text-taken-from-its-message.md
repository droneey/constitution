---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: spec}
with: []
tightens: null
---

While the **program** keeps its **texts** apart from its **code**, every **spec** takes the **texts** it finds **elements** by from that **source**. While the **program** keeps them so, none of those **texts** is typed into the **spec**.

## Why

A spec that types the wording it looks for fails on every rewording while the screen still works, so one change of text rewrites the specs.

## Examples

```pseudo title="Avoid"
let placeOrder = screen.findByRole(Button, { name: "Place order" })
```

```pseudo title="Prefer"
let placeOrder = screen.findByRole(Button, { name: messages.checkout.placeOrder })
```
