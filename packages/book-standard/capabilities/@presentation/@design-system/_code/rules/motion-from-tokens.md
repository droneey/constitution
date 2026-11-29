---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: motion}
with: []
tightens: null
---

Every **motion** driven from **code** reads the same **design tokens** that time **motion** in styles.

## Why

Motion timed outside the tokens drifts from the rest, and a request for reduced motion misses whatever it is not wired to.

It builds on `tokens-single-source-of-appearance`.

## Examples

```pseudo title="Avoid"
# libs/ui/drawer
function openDrawer(drawer)
  call animate(drawer, { offset: 0 }, { duration: 240, easing: "ease-out" })
```

```pseudo title="Prefer"
# libs/ui/drawer
function openDrawer(drawer)
  call animate(drawer, { offset: 0 }, { transition: tokens.motion.enter.standard })
```
