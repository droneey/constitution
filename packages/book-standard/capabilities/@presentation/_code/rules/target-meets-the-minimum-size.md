---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: pointer-target}
with: []
tightens: null
---

Every **pointer target** is at least 24 × 24 **layout units**, its hit area counted. Exempt: a target WCAG 2.2 exempts under Target Size (Minimum), such as a **link** inside a sentence or an undersized target spaced as that criterion allows.

## Why

A target smaller than a fingertip or a tremor allows is missed and the wrong action runs, and on a platform other than the web the measure is that platform's density-independent unit — WCAG 2.2, Target Size (Minimum), and WCAG2ICT.

## Examples

```pseudo title="Avoid"
IconButton({
  icon: CloseIcon,
  label: "Remove " + line.productName,
  size: tokens.size.icon.sm,   # hit area 16 × 16
  onPress: () => onRemove(line.id)
})
```

```pseudo title="Prefer"
# design/tokens
size.icon.sm = 16
size.target.minimum = 24

# cart/cart-line
IconButton({
  icon: CloseIcon,
  label: "Remove " + line.productName,
  iconSize: tokens.size.icon.sm,
  hitArea: tokens.size.target.minimum,
  onPress: () => onRemove(line.id)
})
```
