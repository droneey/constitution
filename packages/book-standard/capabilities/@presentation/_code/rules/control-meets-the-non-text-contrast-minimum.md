---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: control}
with: []
tightens: null
---

Every **control** and every graphic needed to understand the content contrasts with its surroundings by at least 3:1, in every **theme mode**. That holds for the boundaries and states that identify a **control**, the focus indicator, and the parts of such a graphic, such as a status icon or a chart's lines. Exempt: what WCAG 2.2 exempts under Non-text Contrast, such as an inactive **control**, a **control** whose look the **platform** sets unchanged, or a logo, a photograph or another graphic whose particular look is essential to what it conveys.

## Why

A person who cannot see a field's border, the focus or the line of a chart cannot find the control or read what the graphic shows — WCAG 2.2, Non-text Contrast.

## Examples

```pseudo title="Avoid"
theme.light = { surface: "#ffffff", fieldBorder: "#d1d5db" }   # 1.5:1, the field cannot be found
theme.dark = { surface: "#111827", fieldBorder: "#6b7280" }
```

```pseudo title="Prefer"
theme.light = { surface: "#ffffff", fieldBorder: "#8a8f98" }
theme.dark = { surface: "#111827", fieldBorder: "#6b7280" }
```
