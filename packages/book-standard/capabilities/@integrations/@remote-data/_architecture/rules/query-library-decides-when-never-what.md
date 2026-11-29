---
level: must
fact-type: code-runs-work
about: {role: runner, concept: query-library}
with: []
tightens: null
---

Where the **binding units** keep the **remote-data cache**, their **query library** decides when a **use case** runs, never what it decides. It decides when and how often an **operation**'s **use case** runs, by its **remote-data cache**, **retries**, pauses, deduplication and persistence, and what it runs around a **remote-data write** only predicts that **remote-data write**'s outcome and undoes the prediction.

## Why

A rule hidden in the library's configuration never reaches the domain model, so it is proven by no spec of the domain and skipped by every other caller of the operation.

## Examples

```pseudo title="Avoid"
# recommendations/presentation/bindings/queries/show-recommendations
cache.read(recommendationKeys.forCustomer(customer.id), fetchRecommendations, {
  enabled: customer.loyaltyPoints >= premiumPoints  # a rule of the business
})
```

```pseudo title="Prefer"
# recommendations/presentation/bindings/queries/show-recommendations
cache.read(recommendationKeys.forCustomer(customer.id), function(context)
  getRecommendations({ customer }, context), { staleAfter: minutes(10) })

# recommendations/application/use-cases/queries/get-recommendations.use-case
function createGetRecommendations({ recommendationService })
  return function(input, context)
    if not qualifiesForRecommendations(input.customer) then
      return []

    return recommendationService.forCustomer(input.customer.id, context)
```
