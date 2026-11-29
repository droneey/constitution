---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: revealed-content}
with: []
tightens: null
---

When hover reveals it, all **revealed content** stays while the pointer moves onto it and rests over it.

## Why

Content that vanishes as the pointer moves to it cannot be read by a person who magnifies the screen and must move the pointer to see it — WCAG 2.2, Content on Hover or Focus.

## Examples

```pseudo title="Avoid"
Tooltip({
  content: "Delivered by Friday if ordered before 14:00",
  isContentHoverable: false   # hides as the pointer moves onto it
}, InfoButton({ label: "About delivery" }))
```

```pseudo title="Prefer"
Tooltip({
  content: "Delivered by Friday if ordered before 14:00"
}, InfoButton({ label: "About delivery" }))
```
