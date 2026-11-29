---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: overlay}
with: []
tightens: null
---

Every **overlay** the **person** opens many times a session, such as a menu or a command palette, opens without an entrance animation.

## Why

An animation seen for the hundredth time is only a wait, even one that holds nothing back.

## Examples

```pseudo title="Avoid"
CommandPalette(
  isOpen: isPaletteOpen,
  enter: { fade: true, scaleFrom: 0.96, transition: tokens.motion.enter.standard }
)
```

```pseudo title="Prefer"
CommandPalette(
  isOpen: isPaletteOpen,
  exit: { fade: true, transition: tokens.motion.exit.quick }
)
```
