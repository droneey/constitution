---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: motion
with: []
tightens: null
---

While the **person** asks for reduced **motion**, every change carried by a stopped **motion** that moves, scales or turns what the **screen** shows is still shown, by a cut or a fade.

## Why

Motion removed with the feedback it carried leaves the person unsure what changed or whether their action took.

## Examples

```pseudo title="Avoid"
function chooseAddedToCartMotion(isMotionReduced)
  if isMotionReduced then
    return <absent>   # nothing shows the item went in

  return FlyToCart({ transition: tokens.motion.move.standard })
```

```pseudo title="Prefer"
function chooseAddedToCartMotion(isMotionReduced)
  if isMotionReduced then
    return HighlightCartBadge({ effect: Fade, transition: tokens.motion.fade.quick })

  return FlyToCart({ transition: tokens.motion.move.standard })
```
