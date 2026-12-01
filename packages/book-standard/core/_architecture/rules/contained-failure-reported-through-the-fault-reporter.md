---
level: must
fact-type: code-reports-through-port
about:
  role: reported
  concept: contained-failure
with: []
tightens: null
---

Every **contained failure** reaches the **operator** through the **fault reporter** the **composition root** hands in. Neither the result nor the **failure** of the **use case** that contained it carries it.

## Why

A contained failure that only a log would show is either lost or logged by a domain or application layer that should not decide what an operator is told.

## Examples

```pseudo title="Avoid"
# shop/application/use-cases/queries/show-product.use-case
let recommendations = []

try
  recommendations = call recommender.findSimilarTo(product.id, context)
catch error
  logger.warn("recommendations failed", error)
```

```pseudo title="Avoid"
# shop/application/use-cases/queries/show-product.use-case
    try
      recommendations = call recommender.findSimilarTo(product.id, context)
    catch error
      return { product, recommendations: error }
```

```pseudo title="Prefer"
# shop/application/use-cases/queries/show-product.use-case
function createShowProduct({ catalogue, recommender, faultReporter })
  return function(input, context)
    let product = call catalogue.find(input.productId, context)
    let recommendations = Unavailable

    try
      recommendations = call recommender.findSimilarTo(product.id, context)
    catch error
      faultReporter.report(error)

    return { product, recommendations }
```
