---
level: should
fact-type: value-derived-from-value
about: {role: derived, concept: value}
with: []
tightens: null
---

Every **theme mode**'s **values** are derived from the **primitive tokens** by a declared rule. They are recomputed when a **primitive token** changes, never picked by eye.

## Why

A value picked by eye stays as it was when a primitive token changes, and is the first to break the contrast of its theme mode.

## Examples

```pseudo title="Avoid"
# libs/ui/theme/modes
let light = {
  "color.surface.default": color.gray.50,
  "color.surface.muted": color.gray.100
}

let dark = {
  "color.surface.default": color.gray.950,
  "color.surface.muted": color.gray.850  # picked to look right
}
```

```pseudo title="Prefer"
# libs/ui/theme/modes
let light = {
  "color.surface.default": color.gray.50,
  "color.surface.muted": color.gray.100
}

let MIRRORED_STEPS_SUM = 1000

function deriveDark(primitive)
  return primitive.scale.step(MIRRORED_STEPS_SUM - primitive.step)

let dark = mapValues(light, deriveDark)
```
