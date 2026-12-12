---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: interface-state
with: []
tightens: null
---

No **element**'s **interface state** is a **component variant**: its **interface state**,
such as hovered, focused, selected, open, disabled, invalid or busy,
is styled from the **interface state** the **element** itself carries,
never from a **component variant**.

## Why

A look driven by a prop drifts from the state assistive technology announces,
so a person sees one thing and hears another.

## Examples

```pseudo title="Avoid"
let tabStyles = {
  Default: { color: tokens.color.textMuted },
  Selected: { color: tokens.color.text }
}

component OrderTab({ label, variant })
  return Tab(label: label, style: tabStyles[variant])

OrderTab(label: "Shipped", variant: if filter is Shipped then Selected else Default)
```

```pseudo title="Prefer"
let tabStyle = {
  color: tokens.color.textMuted,
  whenSelected: { color: tokens.color.text }
}

component OrderTab({ label, isSelected })
  return Tab(label: label, isSelected: isSelected, style: tabStyle)

OrderTab(label: "Shipped", isSelected: filter is Shipped)
```
