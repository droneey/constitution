---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: raster-image}
with: []
tightens: null
---

Every **raster image** a **screen** shows is fetched for the screen's pixel density: sharp, and never larger than that density needs.

## Why

One image size is blurry on a dense screen and wasteful on a plain one.

## Examples

```pseudo title="Avoid"
Image(
  source: product.getPhotoUrl(width: 1600),
  width: tokens.size.productPhotoWidth,
  height: tokens.size.productPhotoHeight
)
```

```pseudo title="Prefer"
let PHOTO_DENSITIES = [1, 2, 3]

Image(
  sources: PHOTO_DENSITIES.map(density -> {
    url: product.getPhotoUrl(width: tokens.size.productPhotoWidth * density),
    density: density
  }),
  width: tokens.size.productPhotoWidth,
  height: tokens.size.productPhotoHeight
)
```
