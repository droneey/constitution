---
level: must
fact-type: value-holds-value
about: {role: whole, concept: error}
with: []
tightens: error-carries-a-code-never-a-status
---

The **program** raises the **errors** of its **error** library, never `ToolError`.

## Why

A `ToolError` carries a message and no code, so the language model and every caller can tell the failure apart only by its wording.

## Examples

```py title="Avoid"
async def cancel_order(order_id: OrderId) -> CancelledOrder:
    order = await orders.find(order_id)
    if order is None:
        raise ToolError(f"Order {order_id} not found")
    return await orders.save(cancel(order))
```

```py title="Prefer"
async def cancel_order(order_id: OrderId) -> CancelledOrder:
    order = await orders.find(order_id)
    if order is None:
        raise OrderNotFoundError(order_id)
    return await orders.save(cancel(order))
```
