---
level: must
fact-type: code-offers-code
about: {role: offerer, concept: presentation}
with: []
tightens: null
---

${parameter.composition-root}/ registers every **MCP tool** through a **function** a **presentation** offers. Each **presentation** of a **feature**, of a **composition module** or of the **program** offers a **function** that builds its **MCP tools** from the context the root hands it, as a `FastMCP` server of its own that the root mounts or as **MCP tools** that the root adds, and no **MCP tool** is decorated onto a server its **module** builds as it loads.

## Why

A tool decorated onto a server as its module loads registers itself, so no one place lists what the program answers, and it closes over whatever its module built, so a spec cannot build the server with fakes.

## Examples

```py title="Avoid"
# src/shop/features/orders/presentation/tools.py
orders_server = FastMCP(name="orders", mask_error_details=True)


@orders_server.tool
async def find_orders(customer_id: CustomerId) -> tuple[OrderSummary, ...]:
    """List a customer's open orders, newest first."""
    return await find_open_orders(customer_id)
```

```py title="Prefer"
# src/shop/features/orders/presentation/tools.py
def build_orders_server(context: OrdersContext) -> FastMCP:
    orders_server = FastMCP(name="orders", mask_error_details=True)

    @orders_server.tool
    async def find_orders(customer_id: CustomerId) -> tuple[OrderSummary, ...]:
        """List a customer's open orders, newest first."""
        return await context.find_orders(customer_id)

    return orders_server
```
