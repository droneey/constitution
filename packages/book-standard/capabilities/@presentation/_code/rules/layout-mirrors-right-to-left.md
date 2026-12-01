---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: screen
with: []
tightens: null
---

Where its language is written right to left, every **screen**'s layout mirrors: what starts on the left starts on the right, and an icon that points along the reading direction turns. Exempt: numbers, media **controls** and logos, which keep their direction.

## Why

A layout that runs against the reading direction makes a right-to-left reader read every screen backwards.

## Examples

```pseudo title="Avoid"
Row(
  style: { paddingLeft: tokens.space.md },
  children: [Text(order.number), Icon(name: ChevronRight)]
)
```

```pseudo title="Prefer"
Row(
  style: { paddingStart: tokens.space.md },
  children: [Text(order.number), Icon(name: ChevronForward, isMirroredRightToLeft: true)]
)
```
