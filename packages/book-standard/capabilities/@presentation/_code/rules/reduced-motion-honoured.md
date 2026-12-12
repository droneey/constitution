---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: motion
with: []
tightens: null
---

While the **person** asks for reduced **motion**,
every **motion** that is not essential and that moves,
scales or turns what the **screen** shows stops.
Where the **platform** offers no such request,
the **program** declares an option or a **setting** for it.

## Why

Motion makes some people ill, dizzy or unable to read on — WCAG 2.2, Animation from Interactions,
a criterion of level AAA.

## Examples

```pseudo title="Avoid"
function Hero({ image })
  return SlideIn({ transition: tokens.motion.enter.standard }, Image(image))   # moves for everyone
```

```pseudo title="Prefer"
function Hero({ image, isMotionReduced })
  if isMotionReduced then
    return Image(image)

  return SlideIn({ transition: tokens.motion.enter.standard }, Image(image))
```
