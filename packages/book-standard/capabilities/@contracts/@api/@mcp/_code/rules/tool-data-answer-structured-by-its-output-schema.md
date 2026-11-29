---
level: should
fact-type: function-returns-value
about: {role: function, concept: mcp-tool}
with: []
tightens: null
---

Every **MCP tool** that answers with data declares an `outputSchema` and returns `structuredContent` that conforms to it.

## Why

Without the schema the client guesses at prose, where it could validate and parse the answer.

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
