---
level: must
fact-type: code-declares-declaration
about:
  role: code
  concept: binding-unit
with: []
tightens: null
---

Every **binding unit** an outside caller reaches declares where it is defined whether its **operation** needs a verified identity. Such a **unit** is a route, an endpoint, a **subcommand** or a **tool**.

## Why

Access declared away from its binding unit is not read when that unit is reviewed, so one that lost its access, or never had any, passes review unseen.

## Examples

```pseudo title="Avoid"
# presentation/bindings/authenticate
let publicOperations = ["list-products", "show-product"]   # access kept away from its units

# catalog/presentation/bindings/queries/list-products
let onListProducts = binding({
  handle: function(request, getProducts, context)
    return ok(getProducts(parseGetProductsInput(request.query), context))
})
```

```pseudo title="Prefer"
# catalog/presentation/bindings/queries/list-products
let onListProducts = binding({
  access: Public,
  handle: function(request, getProducts, context)
    return ok(getProducts(parseGetProductsInput(request.query), context))
})

# orders/presentation/bindings/commands/cancel-order
let onCancelOrder = binding({
  access: SignedIn,
  handle: function(request, cancelOrder, context) ...
})
```
