---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: element}
with: [presentation]
tightens: null
---

Every image declares its width and height in the markup of its **element**.

## Why

An image without its size has no box until it loads, so the content below it jumps when it arrives and the user loses their place or presses what slid under their finger.

It builds on `late-content-reserves-its-space`.

## Examples

```html title="Avoid"
<img
  src="/products/notebook-800.jpg"
  srcset="/products/notebook-400.jpg 400w, /products/notebook-800.jpg 800w"
  sizes="(min-width: 40rem) 20rem, 100vw"
  alt="Grey linen notebook"> <!-- no box until it loads -->
```

```html title="Prefer"
<img
  src="/products/notebook-800.jpg"
  srcset="/products/notebook-400.jpg 400w, /products/notebook-800.jpg 800w"
  sizes="(min-width: 40rem) 20rem, 100vw"
  width="800"
  height="600"
  alt="Grey linen notebook">
```
