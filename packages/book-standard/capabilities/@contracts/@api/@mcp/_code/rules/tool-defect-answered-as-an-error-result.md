---
level: must
fact-type: function-fails-with-failure
about: {role: failure, concept: defect}
with: []
tightens: defect-answered-as-an-internal-error
---

Every **defect** of an **MCP tool** **call** is answered as a **tool result** with `isError: true` that names it an internal **error**, never as a protocol **error**. Exempt: a **defect** that strikes before the **call** reaches its **MCP tool**, which is answered with the protocol's internal **error**, `-32603`.

## Why

A client may hide a protocol error from the language model, which then retries blind, while a result that names an internal error tells the model the call failed through no fault of its arguments — the MCP specification has clients give the model its tool execution errors, API failures among them, and only allows them to give it protocol errors.

## Examples

```text title="Avoid"
{
  "jsonrpc": "2.0",
  "id": 8,
  "error": { "code": -32603, "message": "Internal error" }
}
```

```text title="Prefer"
{
  "jsonrpc": "2.0",
  "id": 8,
  "result": {
    "resultType": "complete",
    "isError": true,
    "content": [{
      "type": "text",
      "text": "internal: the tool failed through no fault of its arguments. Occurrence occ_7f3a9c2e41."
    }]
  }
}
```
