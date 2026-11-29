---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: raster-image}
with: [presentation]
tightens: null
---

Every **raster image** a **document** shows in its content, such as one a **component** renders, offers its sources by `srcset`. It offers them by width with `sizes`, or by pixel density where the image is shown at one fixed size.

## Why

An `<img src>` alone gives the browser one file for every screen, and only `srcset` lets it pick by density, and with `sizes` by box, before the layout is known.

It builds on `image-sharp-at-the-pixel-density`.

## Examples

```html title="Avoid"
<img
  src="/products/notebook-1600.jpg"
  width="800"
  height="600"
  alt="Grey linen notebook"> <!-- one file for every screen -->
```

```html title="Prefer"
<img
  src="/products/notebook-800.jpg"
  srcset="/products/notebook-400.jpg 400w, /products/notebook-800.jpg 800w, /products/notebook-1600.jpg 1600w"
  sizes="(min-width: 40rem) 20rem, 100vw"
  width="800"
  height="600"
  alt="Grey linen notebook">
```
