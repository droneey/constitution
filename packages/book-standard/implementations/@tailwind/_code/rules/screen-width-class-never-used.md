---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: css-class}
with: []
tightens: null
---

No **CSS class** sizes a width by a viewport unit, as `w-screen`, `w-svw`, `w-lvw` and `w-dvw` do, or their `min-` and `max-` forms.

## Why

`w-screen` is `100vw`, and every viewport unit, small, large or dynamic, counts the scrollbar, so the page scrolls sideways.

It builds on `full-width-leaves-out-the-scrollbar`.

## Examples

```tsx title="Avoid"
<header className="w-screen bg-surface">{children}</header>
```

```tsx title="Prefer"
<header className="w-full bg-surface">{children}</header>
```
