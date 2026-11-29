---
level: should
fact-type: artefact-lies-in-artefact
about: {role: container, concept: screen}
with: []
tightens: null
---

When it arrives after the **screen** is first drawn, all content, such as data, an image, an embed or a notice, has its space reserved before it arrives, from that first draw and at its declared size, whether or not a **loading indicator** of it shows yet, so nothing already shown moves.

## Why

A layout that jumps when content lands makes the user lose their place or press what slid under their finger.

## Examples

```pseudo title="Avoid"
Stack(
  Image(source: product.photo),  # pushes the price down when it lands
  Text(formatMoney(product.price))
)
```

```pseudo title="Prefer"
Stack(
  Image(source: product.photo, width: product.photo.width, height: product.photo.height),
  Text(formatMoney(product.price))
)
```
