---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: css-class}
with: []
tightens: null
---

No **CSS class** sizes a height by the large viewport, as `h-screen` and `h-lvh` do, or their `min-` and `max-` forms.

## Why

`h-screen` is `100vh` and `h-lvh` is `100lvh`, and both count the space under a phone browser's toolbars, so content slides beneath them.

It builds on `viewport-height-leaves-out-the-browsers-toolbars`.

## Examples

```tsx title="Avoid"
<main className="flex min-h-screen flex-col">{children}</main>
```

```tsx title="Prefer"
<main className="flex min-h-svh flex-col">{children}</main>
```
