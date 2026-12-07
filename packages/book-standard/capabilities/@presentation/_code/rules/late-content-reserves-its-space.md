---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: screen
with: []
tightens: null
---

All content of a size known ahead that arrives after a **screen** is first drawn, such as an image or an embed, has its space reserved from that first draw, so nothing already shown moves.

## Why

A layout that jumps when content lands makes the person lose their place or press what slid under their finger — Core Web Vitals, Cumulative Layout Shift.

## Examples

```pseudo title="Avoid"
component ProductCard({ product })
  return Stack(
    Image(source: product.photo),           # no box until it loads
    Text(product.name)
  )
```

```pseudo title="Prefer"
component ProductCard({ product })
  return Stack(
    Image(source: product.photo, width: 800, height: 600),
    Text(product.name)
  )
```
