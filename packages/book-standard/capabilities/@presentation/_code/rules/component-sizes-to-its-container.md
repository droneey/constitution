---
level: should
fact-type: code-uses-value
about: {role: code, concept: component}
with: []
tightens: null
---

Every **component** sizes to the space its container gives it, never to the screen's.

## Why

A component sized to the screen overflows a narrow container on a wide screen, since the screen's size says nothing about the space it was given.

## Examples

```pseudo title="Avoid"
component ProductCard({ product })
  let layout = if readScreenSize().width >= tokens.breakpoint.md then Side else Stacked

  return ProductCardLayout(layout: layout, product: product)
```

```pseudo title="Prefer"
component ProductCard({ product })
  let layout = if readContainerSize().width >= tokens.breakpoint.md then Side else Stacked

  return ProductCardLayout(layout: layout, product: product)
```
