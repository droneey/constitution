---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: spec}
with: []
tightens: server-spec-runs-in-process
---

Every **spec** calls an **MCP tool** through the in-memory client. It is `fastmcp.Client(server)` on the server the **spec** builds, opened with `async with` inside the **case**.

## Why

A spec that calls the tool's function directly skips the schema, the middleware and the answer the language model receives, and a session opened outside the case outlives it; the in-memory transport connects the client to the server object itself.

## Examples

```py title="Avoid"
async def test_should_list_open_orders_when_the_customer_has_some() -> None:
    # Arrange
    context = fake_shop_context(open_orders=(order_one,))
    # Act
    orders = await context.find_orders(customer_one)
    # Assert
    assert orders == (build_summary(order_one),)
```

```py title="Prefer"
async def test_should_list_open_orders_when_the_customer_has_some() -> None:
    # Arrange
    server = build_server(fake_shop_context(open_orders=(order_one,)))
    async with fastmcp.Client(server) as client:
        # Act
        result = await client.call_tool("find_orders", {"customer_id": "customer-1"})
    # Assert
    assert result.structured_content == {"result": [build_summary_json(order_one)]}
```
