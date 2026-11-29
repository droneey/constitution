---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: document}
with: []
tightens: null
---

No **document**'s viewport blocks zooming: its `<meta name="viewport">` holds no `user-scalable=no` and no `maximum-scale` below 5.

## Why

A page that cannot be zoomed fails the people who need its text larger — WCAG 2.2, Resize Text.

It builds on `wcag-aa-conformance`.

## Examples

```html title="Avoid"
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
```

```html title="Prefer"
<meta name="viewport" content="width=device-width, initial-scale=1">
```
