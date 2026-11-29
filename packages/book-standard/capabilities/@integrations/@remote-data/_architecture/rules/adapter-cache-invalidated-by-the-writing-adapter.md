---
level: must
fact-type: code-lives-in-layer
about: {role: code, concept: adapter}
with: []
tightens: code-placed-by-its-reason-to-change
---

Every **adapter** that makes a **remote-data write** invalidates the data that **remote-data write** changed in each **adapter cache** that holds it.

## Why

An invalidation made away from the write that knows what it changed reloads too much or misses what changed, so the program shows stale data.

## Examples

```pseudo title="Avoid"
# root/cache
let supplierCache = createCache({
  afterEveryWrite: function() supplierCache.invalidateEverything()
})
```

```pseudo title="Prefer"
# catalogue/infrastructure/adapters/supplier/supplier-catalogue
function createSupplierCatalogue({ http, cache })
  return {
    renameProduct: function(productId, name, context)
      await http.post(`/products/${productId}/name`, { name }, context)

      cache.invalidate(productKeys.buildDetail(productId))
  }
```
