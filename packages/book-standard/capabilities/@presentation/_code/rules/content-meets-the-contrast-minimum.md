---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: text}
with: []
tightens: null
---

All **text** and every image of **text** contrasts with its background by at least 4.5:1 in every **theme mode**, and large **text** and every image of large **text** by 3:1. Exempt: **text** or an image of **text** that WCAG 2.2 exempts under Contrast (Minimum), such as a logotype or an inactive **control**'s label.

## Why

A reader who cannot see the text cannot read the screen, and low contrast is the accessibility failure met most often — WCAG 2.2, Contrast (Minimum).

## Examples

```pseudo title="Avoid"
theme.light = { surface: "#ffffff", textMuted: "#6b7280" }
theme.dark = { surface: "#111827", textMuted: "#6b7280" }   # 3.7:1 in dark mode
```

```pseudo title="Prefer"
theme.light = { surface: "#ffffff", textMuted: "#6b7280" }
theme.dark = { surface: "#111827", textMuted: "#9ca3af" }
```
