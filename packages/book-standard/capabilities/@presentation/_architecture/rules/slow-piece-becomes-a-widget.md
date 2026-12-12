---
level: should
fact-type: code-calls-code
about:
  role: caller
  concept: screen-piece
with: []
tightens: null
---

Every **screen piece** whose loading would hold back its **screen** becomes a **widget**
that loads its own data through a **binding unit**.

## Why

A slow screen piece loaded by its screen holds the whole screen behind its wait,
though the rest has its data.

## Examples

```pseudo title="Avoid"
component ProductScreen({ params })
  let both = combineStates(
    showProduct(params.productId),
    showRecommendations(params.productId)  # slow, holds back the whole screen
  )

  when both
    is Loading then return LoadingIndicator()
    is Failed then return ErrorNotice(error: both.error, onRetry: both.retry)
    is Loaded then return Stack(
      ProductDetails({ product: both.data[0] }),
      Recommendations({ products: both.data[1] })
    )
```

```pseudo title="Prefer"
component ProductScreen({ params })
  let product = showProduct(params.productId)

  when product
    is Loading then return LoadingIndicator()
    is Failed then return ErrorNotice(error: product.error, onRetry: product.retry)
    is Loaded then return Stack(
      ProductDetails({ product: product.data }),
      CatalogRecommendationsWidget({ productId: params.productId })
    )
```
