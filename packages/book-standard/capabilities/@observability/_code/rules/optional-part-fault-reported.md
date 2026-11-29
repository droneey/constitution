---
level: must
fact-type: code-logs-occurrence
about: {role: logged, concept: failure}
with: []
tightens: null
---

Every **failure** contained where an **optional part** is called is logged there, or reported there to the **unit** that logs it.

## Why

A fault contained and not reported leaves the part unavailable while nobody sees why, so it stays broken.

## Examples

```pseudo title="Avoid"
# catalogue/application/use-cases/queries/show-product.use-case
function createShowProduct({ productQueries, recommendations })
  return function(input, context)
    let product = await productQueries.find(input.productId, context)

    try
      return { product, related: await recommendations.forProduct(input.productId, context) }
    catch RecommendationsUnavailableError
      return { product, related: [] }  # broken, and nobody hears of it
```

```pseudo title="Prefer"
# catalogue/application/use-cases/queries/show-product.use-case
function createShowProduct({ productQueries, recommendations, faults })
  return function(input, context)
    let product = await productQueries.find(input.productId, context)

    try
      return { product, related: await recommendations.forProduct(input.productId, context) }
    catch RecommendationsUnavailableError as failure
      faults.report(failure)

      return { product, related: [] }
```
