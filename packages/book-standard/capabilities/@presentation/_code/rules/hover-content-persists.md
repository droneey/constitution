---
level: must
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: revealed-content}
with: []
tightens: null
---

All **revealed content** stays until it is dismissed, its trigger is left or it is no longer relevant.

## Why

Content that disappears on a timer is gone before a slow reader finishes it — WCAG 2.2, Content on Hover or Focus.

## Examples

```pseudo title="Avoid"
Tooltip({
  content: "Delivered by Friday if ordered before 14:00",
  hideAfter: tokens.time.tooltip   # gone mid-sentence
}, InfoButton({ label: "About delivery" }))
```

```pseudo title="Prefer"
Tooltip({
  content: "Delivered by Friday if ordered before 14:00"
}, InfoButton({ label: "About delivery" }))
```
