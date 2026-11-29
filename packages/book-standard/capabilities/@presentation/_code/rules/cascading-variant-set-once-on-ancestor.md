---
level: should
fact-type: value-written-in-artefact
about: {role: value, concept: component-variant}
with: []
tightens: null
---

Every **component variant** that restyles descendants is set once on their ancestor, never passed down as a **prop**. Such a **component variant** is, for instance, a themed subtree or a look a parent sets, and it is resolved by the **platform**'s inheritance of styles or, where the **platform** has none, by the **theme**'s own scope.

## Why

A prop drilled for looks couples every component in between to a decision only the ancestor and the leaves care about.

## Examples

```pseudo title="Avoid"
component PromoBanner({ promo })
  return Box(
    background: tokens.color.surfaceInverse,
    Heading(promo.title, tone: Inverse),
    Text(promo.text, tone: Inverse),
    Button(label: promo.actionLabel, tone: Inverse, onPress: promo.open)
  )
```

```pseudo title="Prefer"
component PromoBanner({ promo })
  return ThemeScope(
    mode: Inverse,
    Box(
      background: tokens.color.surface,
      Heading(promo.title),
      Text(promo.text),
      Button(label: promo.actionLabel, onPress: promo.open)
    )
  )
```
