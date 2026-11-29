---
level: should
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every item in an **MCP tool**'s **answer** carries the **identifier** the **MCP tools** acting on it accept.

## Why

A language model chains tools only through the values one answer hands to the next call, so an item without its identifier leaves the model to guess one or to ask again.

## Examples

```text title="Avoid"
orders_search answer
{
  "orders": [
    { "number": "#1042", "status": "shipped" }
  ]
}
```

```text title="Prefer"
orders_search answer
{
  "orders": [
    { "orderId": "ord_8f2k", "number": "#1042", "status": "shipped" }
  ]
}
```
