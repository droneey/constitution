---
level: must
fact-type: code-registers-code
about:
  role: registrar
  concept: composition-root
with: []
tightens: one-error-handler-registered-by-the-root
---

The one **error** **handler** is a middleware that the **composition root** adds to the server. Its `on_call_tool` answers every **failure** of a **call**.

## Why

A handler inside each tool misses what fastmcp raises before the tool runs, a refused argument or an unknown tool, while the middleware wraps every call and receives those too.

## Examples

```py title="Avoid"
@server.tool
async def cancel_order(order_id: OrderId) -> CancelledOrder:
    """Cancel an open order, and return it."""
    try:
        return await context.cancel_order(order_id)
    except ShopError as error:
        return answer_failure(error)
```

```py title="Prefer"
# src/shop/root/server.py
def build_server(context: ShopContext) -> FastMCP:
    server = FastMCP(name="shop", mask_error_details=True)
    server.add_middleware(FailureMiddleware(mapping=FAILURE_MAPPING))
    server.mount(build_orders_server(context.orders))
    return server
```
