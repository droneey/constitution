---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: control}
with: [presentation]
tightens: null
---

Every busy submit **control** stays focusable, never `disabled`. It is marked busy by `aria-disabled`.

## Why

A `disabled` button drops its focus to the page and leaves the order of the keyboard, while one marked by `aria-disabled` keeps its place in that order and is announced as unavailable.

It builds on `submit-busy-keeps-its-focus`.

## Examples

```html title="Avoid"
<button type="submit" disabled>Placing order…</button> <!-- focus drops to the page -->
```

```html title="Prefer"
<button type="submit" aria-disabled="true">Placing order…</button>
```
