---
level: must
fact-type: value-holds-value
about: {role: whole, concept: error}
with: [rest]
tightens: error-carries-a-code-never-a-status
---

The **program** raises the **errors** of its **error** library, never `HTTPException`, in the **handlers** of its **REST API** as anywhere else.

## Why

An `HTTPException` carries a status and no code, so a caller cannot branch on it, and it ties the code that raises it to HTTP.

## Examples

```py title="Avoid"
async def get_order(order_id: OrderId, orders: OrderRepositoryPort) -> Order:
    order = await orders.find(order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    return order
```

```py title="Prefer"
async def get_order(order_id: OrderId, orders: OrderRepositoryPort) -> Order:
    order = await orders.find(order_id)
    if order is None:
        raise OrderNotFoundError(order_id)
    return order
```
