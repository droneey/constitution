---
level: must
fact-type: function-takes-parameter
about: {role: function, concept: handler}
with: []
tightens: null
---

Every parameter of a route's **path** is a **parameter** of its **handler** or of a **FastAPI dependency** the **handler** takes through `Depends`.

## Why

A path parameter neither the handler nor its dependency takes is parsed by nobody, and the route matches values the program never checks.

## Examples

```py title="Avoid"
@router.get("/customers/{customer_id}/orders/{order_id}")
async def show_order(
    order_id: OrderId, get_order: Annotated[GetOrder, Depends(provide_get_order)]
) -> OrderView:
    return await get_order(order_id)
```

```py title="Prefer"
@router.get("/customers/{customer_id}/orders/{order_id}")
async def show_order(
    customer_id: CustomerId,
    order_id: OrderId,
    get_order: Annotated[GetOrder, Depends(provide_get_order)],
) -> OrderView:
    return await get_order(customer_id, order_id)
```
