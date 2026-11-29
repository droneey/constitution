---
level: must
fact-type: function-takes-parameter
about: {role: parameter, concept: parameter}
with: []
tightens: null
---

Every source of a **handler**'s or a **FastAPI dependency**'s **parameter**, a **FastAPI dependency** included, is declared in `Annotated[...]`, never as a default **value**. Their markers, such as `Depends`, `Query`, `Path`, `Header` and `Body`, sit inside the **annotation**.

## Why

A source declared as a default value takes the place of the parameter's real default, and the function called outside FastAPI receives the `Depends` or `Query` object instead of a value.

## Examples

```py title="Avoid"
async def show_orders(
    limit: int = Query(20, le=100),
    list_orders: ListOrders = Depends(provide_list_orders),
) -> OrderPage:
    return await list_orders(limit=limit)
```

```py title="Prefer"
async def show_orders(
    list_orders: Annotated[ListOrders, Depends(provide_list_orders)],
    limit: Annotated[int, Query(le=100)] = 20,
) -> OrderPage:
    return await list_orders(limit=limit)
```
