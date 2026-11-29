---
level: must
fact-type: code-uses-value
about: {role: code, concept: component}
with: []
tightens: null
---

Every **value** of a **component**'s appearance comes from a **design token**, never from a **literal** **value**: its **colour**, space, **visual size**, font, radius, shadow, **motion** and stacking order. Exempt: a **value** no **theme** names, such as `0`, a percentage, a viewport unit or `auto`, and a breakpoint repeated where the **platform** cannot read a **design token**.

## Why

A literal value is a look no change of token reaches, so a theme changes every component but the ones that wrote it in place — a single source of truth.

It builds on `literal-with-a-meaning-is-named`.

## Examples

```pseudo title="Avoid"
component PromoCard({ promo })
  return Box(
    padding: 12,
    radius: 8,
    background: "#F4F4F5",
    Text(promo.text, size: 14)
  )
```

```pseudo title="Prefer"
component PromoCard({ promo })
  return Box(
    padding: tokens.space.md,
    radius: tokens.radius.md,
    background: tokens.color.surfaceMuted,
    Text(promo.text, font: tokens.font.body)
  )
```
