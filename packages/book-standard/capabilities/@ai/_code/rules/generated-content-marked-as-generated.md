---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: model-output
with: []
tightens: null
---

Wherever the law that binds the **product** asks it, every **model output** carries a machine-readable mark that says so. Such a **model output** is **text**, audio, an image or a video.

## Why

A notice on the screen stays behind when the file is copied, so the content passes for a person's work wherever it goes next, and Article 50 of the EU AI Act requires the mark from 2 August 2026, or from 2 December 2026 for a system on the market before then.

## Examples

```pseudo title="Avoid"
function createProductImage(product, context)
  let image = imageModel.generate(buildProductImageCall(product, context))

  return images.save(product.id, image.bytes)
```

```pseudo title="Prefer"
function createProductImage(product, context)
  let image = imageModel.generate(buildProductImageCall(product, context))
  let marked = withGeneratedMark(image.bytes, {
    generator: image.model,
    createdAt: clock.readTime(),
  })

  return images.save(product.id, marked)
```
