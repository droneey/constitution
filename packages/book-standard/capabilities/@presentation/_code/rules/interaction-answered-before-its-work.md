---
level: should
fact-type: occurrence-has-measure
about: {role: occurrence, concept: interaction}
with: []
tightens: null
---

Every **interaction** shows its first visible response, such as a pressed state, an opened **overlay** or a busy mark, before the **work** it starts, within a bound the project sets.

## Why

A press that shows nothing reads as missed, so the user presses again or leaves.

## Examples

```pseudo title="Avoid"
function onAddToCart(product)
  setCart(addToCart(product))  # nothing shows until the server answers
```

```pseudo title="Prefer"
function onAddToCart(product)
  setAddingProductId(product.id)

  try
    setCart(addToCart(product))
  finally
    setAddingProductId(<absent>)
```
