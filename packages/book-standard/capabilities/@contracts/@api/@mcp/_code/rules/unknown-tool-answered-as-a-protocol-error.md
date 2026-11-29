---
level: must
fact-type: failure-carried-by-value
about: {role: carrier, concept: error}
with: []
tightens: null
---

Every unknown **MCP tool**'s **call**, and every **request** that breaks the protocol, gets a protocol **error**, never a **tool result**.

## Why

A call the server cannot route reached no tool, so no tool result can carry it, and the protocol's own error is what every client reads for it.

## Examples

```text title="Avoid"
{
  "jsonrpc": "2.0",
  "id": 9,
  "result": {
    "resultType": "complete",
    "isError": true,
    "content": [{ "type": "text", "text": "No tool named orders_cancle." }]
  }
}
```

```text title="Prefer"
{
  "jsonrpc": "2.0",
  "id": 9,
  "error": { "code": -32602, "message": "Unknown tool: orders_cancle" }
}
```
