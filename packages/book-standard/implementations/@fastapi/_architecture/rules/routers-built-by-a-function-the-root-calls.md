---
level: must
fact-type: code-registers-code
about: {role: registrar, concept: composition-root}
with: []
tightens: null
---

Every router the **composition root** includes is built by a **function** its **presentation** offers. Each **presentation** of a **feature**, of a **composition module** or of the **program** offers a **function** that declares its routes from the context the root hands it, and no router is decorated as its **module** loads.

## Why

A router its module decorates on import registers itself where the root lists nothing, and closes over whatever its module built, so a spec cannot build the app with fakes.

## Examples

```py title="Avoid"
# src/shop/features/orders/presentation/routes.py
router = APIRouter(prefix="/orders")


@router.get("/{order_id}")
async def show_order(order_id: OrderId) -> OrderView:
    return await get_order(order_id)
```

```py title="Prefer"
# src/shop/features/orders/presentation/routes.py
def build_orders_router(context: OrdersContext) -> APIRouter:
    router = APIRouter(prefix="/orders")

    @router.get("/{order_id}")
    async def show_order(order_id: OrderId) -> OrderView:
        return await context.get_order(order_id)

    return router
```
