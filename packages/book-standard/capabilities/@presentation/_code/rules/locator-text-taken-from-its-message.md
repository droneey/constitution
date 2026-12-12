---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: spec
with: []
tightens: null
---

While the **program** keeps its **texts** apart from its **code**,
every **spec** takes the **texts** it finds **elements** by from that **source**.
While the **program** keeps them so, none of those **texts** is typed into the **spec**.
Every **element** a **spec** finds is found by its role, its label or its **text**,
never by a class or an internal **state**, save one no **person** perceives,
found by an attribute the **code** that renders it sets for the **spec**.

## Why

A spec that types the wording it looks for fails on every rewording while the screen still works,
so one change of text rewrites the specs.

## Examples

```pseudo title="Avoid"
let placeOrder = screen.findByRole(Button, { name: "Place order" })
```

```pseudo title="Prefer"
let placeOrder = screen.findByRole(Button, { name: messages.checkout.placeOrder })
```
