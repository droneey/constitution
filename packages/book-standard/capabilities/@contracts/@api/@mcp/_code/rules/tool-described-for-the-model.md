---
level: should
fact-type: value-holds-value
about: {role: whole, concept: tool-definition}
with: []
tightens: null
---

Every **MCP tool's definition** says what the **MCP tool** does, when to call it and what it returns.

## Why

A language model chooses a tool from its definition alone, so what the definition leaves out becomes a wrong call.

## Examples

```text title="Avoid"
{
  "name": "orders_list",
  "description": "Gets orders."
}
```

```text title="Prefer"
{
  "name": "orders_list",
  "description": "Lists the signed-in customer's orders, newest first. Call it to find an order before tracking, cancelling or returning it. Returns up to 20 orders, each with its orderId, number, status and total."
}
```
