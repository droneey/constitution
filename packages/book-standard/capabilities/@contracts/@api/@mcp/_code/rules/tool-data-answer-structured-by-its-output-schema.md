---
level: should
fact-type: function-returns-value
about:
  role: function
  concept: mcp-tool
with: []
tightens: null
---

Every **MCP tool** that answers with data declares an `outputSchema` and returns `structuredContent`
that conforms to it.
That **answer** carries the same **JSON payload** as **text** too.

## Why

Without the schema the client guesses at prose,
and a client that predates structured content reads only the text — the MCP specification.

## Examples

```text title="Avoid"
tool orders_get
  inputSchema:   { ... }

result
{
  "content": [{ "type": "text", "text": "Order ord_8f2k is shipped." }]
}
```

```text title="Prefer"
tool orders_get
  inputSchema:   { ... }
  outputSchema:  {
    "type": "object",
    "properties": {
      "orderId": { "type": "string" },
      "status": { "type": "string" }
    },
    "required": ["orderId", "status"]
  }

result
{
  "content": [{ "type": "text", "text": "{\"orderId\":\"ord_8f2k\",\"status\":\"shipped\"}" }],
  "structuredContent": { "orderId": "ord_8f2k", "status": "shipped" }
}
```
