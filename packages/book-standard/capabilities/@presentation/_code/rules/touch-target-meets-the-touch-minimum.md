---
level: must
fact-type: artefact-has-measure
about:
  role: artefact
  concept: pointer-target
with: []
tightens: null
---

While the primary pointer is touch, every **pointer target** is at least 40 × 40 **layout units**, its hit area counted. Exempt: a target WCAG 2.2 exempts under Target Size (Minimum) for a **reason** other than its spacing, such as a **link** inside a sentence or a **control** the **user** agent draws.

## Why

A finger covers far more than a cursor, so a target that a mouse hits at 24 is missed by a fingertip often enough to run the wrong action, and 40 is the project's floor: above the smallest control the phone platforms allow, short of the 44 to 48 they give as the default.

## Examples

```pseudo title="Avoid"
# apps/mobile/cart/cart-line
IconButton({
  icon: CloseIcon,
  label: "Remove " + line.productName,
  hitArea: tokens.size.target.minimum,   # 24, a mouse's floor, under a finger
  onPress: () => onRemove(line.id)
})
```

```pseudo title="Prefer"
# design/tokens
size.target.touch = 48

# apps/mobile/cart/cart-line
IconButton({
  icon: CloseIcon,
  label: "Remove " + line.productName,
  hitArea: tokens.size.target.touch,
  onPress: () => onRemove(line.id)
})
```
