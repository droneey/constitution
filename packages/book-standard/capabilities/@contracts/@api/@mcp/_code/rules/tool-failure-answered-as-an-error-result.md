---
level: must
fact-type: failure-carried-by-value
about: {role: failure, concept: expected-failure}
with: []
tightens: failure-answered-by-its-code
---

Every refused **argument** and **expected failure** of an **MCP tool** is answered as a **tool result** with `isError: true`, never as a protocol **error**. It carries the **failure**'s code and a **text** naming what to change.

## Why

A client shows a tool's error to the language model so that it corrects itself, but may hide a protocol error from it, so a failure sent as one leaves the model to retry blind.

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
