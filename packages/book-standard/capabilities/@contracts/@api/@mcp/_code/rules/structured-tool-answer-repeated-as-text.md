---
level: should
fact-type: value-holds-value
about: {role: whole, concept: answer}
with: []
tightens: null
---

Every **MCP tool**'s **answer** that carries `structuredContent` carries the same **JSON payload** as **text** too.

## Why

A client that predates structured content reads only the text, and reads nothing of an answer that has none.

## Examples

```text title="Avoid"
{
  "content": [],
  "structuredContent": { "orderId": "ord_8f2k", "status": "shipped" }
}
```

```text title="Prefer"
{
  "content": [{ "type": "text", "text": "{\"orderId\":\"ord_8f2k\",\"status\":\"shipped\"}" }],
  "structuredContent": { "orderId": "ord_8f2k", "status": "shipped" }
}
```
