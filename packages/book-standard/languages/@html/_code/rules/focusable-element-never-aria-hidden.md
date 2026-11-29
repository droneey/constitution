---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: element}
with: [presentation]
tightens: null
---

No **element** that can take focus, or holds one that can, is `aria-hidden`. Exempt: content behind an open modal layer, while focus stays in that layer.

## Why

A screen reader user then reaches a control their reader cannot name or describe, and hears nothing where the focus is — WCAG 2.2, Name, Role, Value.

It builds on `wcag-aa-conformance`.

## Examples

```html title="Avoid"
<li aria-hidden="true"> <!-- its link still takes focus -->
  <a href="/products/notebook">Grey linen notebook</a>
</li>
```

```html title="Prefer"
<li inert>
  <a href="/products/notebook">Grey linen notebook</a>
</li>
```
