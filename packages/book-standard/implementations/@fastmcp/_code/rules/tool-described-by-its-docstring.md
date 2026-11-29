---
level: should
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: docstring}
with: []
tightens: null
---

Every **MCP tool** is described by its **docstring**, which says what the **MCP tool** does, when to call it and what it returns.

## Why

FastMCP sends a tool's docstring as its description, so a tool without one reaches the language model as a name whose use it must guess.

## Examples

```py title="Avoid"
@server.tool
async def find_orders(customer_id: CustomerId) -> tuple[OrderSummary, ...]:
    return await context.find_orders(customer_id)
```

```py title="Prefer"
@server.tool
async def find_orders(customer_id: CustomerId) -> tuple[OrderSummary, ...]:
    """List a customer's open orders, newest first.

    Call it before cancelling or refunding, to learn the order's id.
    Returns each order's id, status and total in cents.
    """
    return await context.find_orders(customer_id)
```
