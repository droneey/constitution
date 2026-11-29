---
level: should
fact-type: value-has-measure
about: {role: value, concept: cache-key}
with: []
tightens: null
---

Every **cache key** has its own staleness: how long its entry stays fresh and when it is read again.

## Why

One policy for every key either fetches again data that never changes or shows stale data that changes every second.

## Examples

```pseudo title="Avoid"
# root/cache
let cache = createCache({ staleAfter: seconds(30) })  # product texts and stock levels alike
```

```pseudo title="Prefer"
# catalogue/presentation/bindings/queries/show-product
cache.read(productKeys.buildDetail(productId), fetchProduct, { staleAfter: hours(1) })

# catalogue/presentation/bindings/queries/show-stock
cache.read(stockKeys.buildLevel(productId), fetchStock, { staleAfter: seconds(5) })
```

## Writes
