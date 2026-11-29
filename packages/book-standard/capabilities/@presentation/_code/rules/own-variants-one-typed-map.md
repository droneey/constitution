---
level: should
fact-type: value-written-in-artefact
about: {role: value, concept: own-variant}
with: []
tightens: null
---

Every **component**'s **own variants** are declared in one place. That place is a typed map from **component variant** to style, or a **function** whose exhaustive **branch** gives each **component variant**'s style, and no condition outside it decides a style.

## Why

A style decided by a condition outside the declaration is missed by the next change to that component variant — a single source of truth.

## Examples

```pseudo title="Avoid"
let badgeTones = {
  Neutral: { background: tokens.color.surfaceMuted },
  Danger: { background: tokens.color.dangerSurface }
}

component Badge({ tone, label })
  return Box(
    style: badgeTones[tone],
    Text(label, weight: if tone is Danger then tokens.font.weightStrong else tokens.font.weightRegular)
  )
```

```pseudo title="Prefer"
let badgeTones: Map<BadgeTone, Style> = {
  Neutral: { background: tokens.color.surfaceMuted, weight: tokens.font.weightRegular },
  Danger: { background: tokens.color.dangerSurface, weight: tokens.font.weightStrong }
}

component Badge({ tone, label })
  return Box(style: badgeTones[tone], Text(label))
```
