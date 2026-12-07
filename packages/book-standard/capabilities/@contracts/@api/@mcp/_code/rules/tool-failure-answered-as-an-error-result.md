---
level: must
fact-type: failure-carried-by-value
about:
  role: failure
  concept: expected-failure
with: []
tightens: expected-failure-carries-a-stable-code
---

Every refused **argument**, **expected failure** and **defect** of a **call** that reaches its **MCP tool** is answered as a **tool result** with `isError: true`, never as a protocol **error** or an HTTP status, a refusal of the right to one object included. That of a refused **argument** or an **expected failure** carries the **failure**'s code and a **text** naming what to change.

## Why

A client shows a tool's result to the language model so that it corrects itself, but may hide a protocol error from it and reads an HTTP status as the transport's verdict, so an outcome sent either way leaves the model to retry blind — the MCP specification (2025-11-25 and 2026-07-28).

## Examples

```text title="Avoid"
{
  "jsonrpc": "2.0",
  "id": 7,
  "error": { "code": -32602, "message": "Order ord_9 has shipped" }
}
```

```text title="Prefer"
{
  "jsonrpc": "2.0",
  "id": 7,
  "result": {
    "resultType": "complete",
    "isError": true,
    "content": [{
      "type": "text",
      "text": "order.already-shipped: ord_9 has shipped. Call orders_start_return to take it back."
    }]
  }
}
```
