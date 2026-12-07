---
level: should
fact-type: value-derived-from-value
about:
  role: derived
  concept: component-variant
with: []
tightens: null
---

Every **component variant** takes its values from the scale the **design system** declares once for an axis its **design tokens** also have, such as a size of `sm`, `md` and `lg` or a tone of `neutral`, `brand` and `danger`. Each **component** takes the subset it needs.

## Why

A component with a scale of its own gives a size or a tone another meaning than its neighbours do, so its `md` no longer matches the `md` token it reads, and a caller learns a new word for each component.

## Examples

```pseudo title="Avoid"
# libs/ui/button
type ButtonProps = { size: "small" | "regular" | "big", tone: "primary" | "destructive" }

# libs/ui/badge
type BadgeProps = { size: "xs" | "s" | "m", tone: "info" | "red" }
```

```pseudo title="Prefer"
# libs/ui/theme/scales
type Size = "sm" | "md" | "lg"
type Tone = "neutral" | "brand" | "danger"

# libs/ui/button
type ButtonProps = { size: Size, tone: Tone }

# libs/ui/badge
type BadgeProps = { size: "sm" | "md", tone: Tone }
```
