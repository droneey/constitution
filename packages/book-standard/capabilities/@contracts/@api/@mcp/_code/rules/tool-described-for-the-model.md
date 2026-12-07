---
level: should
fact-type: value-holds-value
about:
  role: whole
  concept: tool-definition
with: []
tightens: null
---

Every **MCP tool's definition** holds a description that says what its **MCP tool** does, when to call it and what it returns.

## Why

A language model picks a tool from its description alone, so a description that leaves out when to call the tool or what it returns leaves the model to guess from a name: it calls the wrong tool, or skips the one it needs.

## Examples

```text title="Avoid"
{
  "name": "orders_find",
  "description": "Finds orders."
}
```

```text title="Prefer"
{
  "name": "orders_find",
  "description": "Lists a customer's open orders, newest first. Call it before cancelling or refunding, to learn the order's id. Returns each order's id, status and total in cents."
}
```
