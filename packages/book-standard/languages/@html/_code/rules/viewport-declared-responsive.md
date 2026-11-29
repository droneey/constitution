---
level: must
fact-type: value-written-in-artefact
about: {role: artefact, concept: document}
with: []
tightens: null
---

Every **document** a browser opens as a **page** declares the responsive viewport, `<meta name="viewport" content="width=device-width, initial-scale=1">`.

## Why

Without it a phone lays the page out at a desktop's width and shrinks it, so its text is too small to read and its lines run past the screen — WCAG 2.2, Reflow.

It builds on `wcag-aa-conformance`.

## Examples

```html title="Avoid"
<head>
  <meta charset="utf-8">
  <title>Your cart</title>
</head> <!-- a phone lays it out at a desktop's width -->
```

```html title="Prefer"
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Your cart</title>
</head>
```
