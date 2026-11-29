---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: raster-image}
with: []
tightens: null
---

Every **raster image** a **page** shows in its content is served as AVIF or WebP.

## Why

A JPEG or a PNG carries the same picture in more bytes, which people on slow networks wait for, while every current browser decodes AVIF and WebP.

## Examples

```html title="Avoid"
<img src="/images/espresso-machine.jpg" alt="Espresso machine, brushed steel" width="640" height="480" />
```

```html title="Prefer"
<picture>
  <source srcset="/images/espresso-machine.avif" type="image/avif" />
  <img src="/images/espresso-machine.webp" alt="Espresso machine, brushed steel" width="640" height="480" />
</picture>
```
