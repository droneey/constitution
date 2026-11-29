---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: defect}
with: []
tightens: null
---

When a **defect** inside an **optional part** is replaced by a fallback where that part is called, the fallback shows the part as unavailable.

## Why

A defect handled like an expected failure hides the bug and corrupts the data that follows.

## Examples

```pseudo title="Avoid"
# composition/catalog/presentation/bindings/queries/show-product
function onShowProduct(input, { product, recommendations }, context)
  let shown = call product.show(input, context)

  try
    return shown with { picks: call recommendations.for(shown, context) }
  catch error
    return shown with { picks: [] }  # reads as "nothing to recommend"
```

```pseudo title="Prefer"
# composition/catalog/presentation/bindings/queries/show-product
function onShowProduct(input, { product, recommendations }, context)
  let shown = call product.show(input, context)

  try
    return shown with { picks: call recommendations.for(shown, context) }
  catch error
    reportFault(error)

    return shown with { picks: Unavailable }
```
