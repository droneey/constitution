---
level: should
fact-type: artefact-named-after-artefact
about: {role: named, concept: concept}
with: []
tightens: null
---

No **design token**'s **concept** names a **component**, such as `card` or `button`. A **component**'s own look comes from its **component variants** over **semantic tokens**.

## Why

A token named after one component cannot be shared, and every new component then adds tokens of its own that drift from its neighbours.

## Examples

```pseudo title="Avoid"
color.card.background = {color.gray.50}
radius.button.default = {radius.base.200}

# libs/ui/card
let cardStyle = { background: tokens.color.card.background }
```

```pseudo title="Prefer"
color.surface.raised = {color.gray.50}
radius.control.default = {radius.base.200}

# libs/ui/card
let cardStyle = { background: tokens.color.surface.raised }
```
