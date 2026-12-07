---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: screen
with: []
tightens: null
---

While the **program** offers a language written right to left, every **screen**'s layout mirrors in it: what starts on the left starts on the right, an icon that points along the reading direction turns, and every side along the line, of a margin, a padding, a border, an inset, a float, a clear or a **text** alignment, is written in its logical form, such as start and end, never as left or right. Exempt: numbers, media **controls** and logos, which keep their direction.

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
