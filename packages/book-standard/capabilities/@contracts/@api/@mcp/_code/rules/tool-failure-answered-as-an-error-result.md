---
level: must
fact-type: failure-carried-by-value
about:
  role: failure
  concept: expected-failure
with: []
tightens: expected-failure-carries-a-stable-code
---

Every outcome of an **MCP tool** **call** is answered as its **tool result**, never as a protocol **error** or an HTTP status. A refused **argument** or an **expected failure** is a **tool result** with `isError: true`, carrying the **failure**'s code and a **text** naming what to change. A **defect** is a **tool result** with `isError: true` that names it an internal **error**. An HTTP status answers only what the transport and the authorization decide. Every **call** of an unknown **MCP tool**, and every **request** that breaks the protocol, gets a protocol **error**, never a **tool result**. Exempt: from the first sentence, the **call** of an unknown **MCP tool**; from the first and third sentences, a **defect** that strikes before the **call** reaches its **MCP tool**, which is answered with the protocol's internal **error**, `-32603`.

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
