---
level: must
fact-type: artefact-reached-through-artefact
about: {role: reached, concept: revealed-content}
with: []
tightens: null
---

All **revealed content** can be dismissed without moving the pointer or focus, such as by Escape.

## Why

Content laid over the screen that only moving away dismisses hides what a person magnifying the screen came to read — WCAG 2.2, Content on Hover or Focus.

## Examples

```pseudo title="Avoid"
Tooltip({
  content: "Prices include VAT",
  isDismissedByEscape: false   # only moving away hides it
}, InfoButton({ label: "About prices" }))
```

```pseudo title="Prefer"
Tooltip({
  content: "Prices include VAT"
}, InfoButton({ label: "About prices" }))
```
