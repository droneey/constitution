---
level: should
fact-type: value-written-in-artefact
about: {role: value, concept: state}
with: []
tightens: null
---

All passing **state**, such as an open menu or a hover, lives in the **component** that shows it.

## Why

State lifted above the component that shows it is shared by accident and copied until the copies disagree.

## Examples

```pseudo title="Avoid"
component ProductScreen({ product })
  let [isShareMenuOpen, setIsShareMenuOpen] = state(false)

  return Stack(
    ProductDetails(product: product),
    ShareMenu(url: product.url, isOpen: isShareMenuOpen, onOpenChange: setIsShareMenuOpen)
  )
```

```pseudo title="Prefer"
component ProductScreen({ product })
  return Stack(
    ProductDetails(product: product),
    ShareMenu(url: product.url)
  )

component ShareMenu({ url })
  let [isOpen, setIsOpen] = state(false)
  ...
```
