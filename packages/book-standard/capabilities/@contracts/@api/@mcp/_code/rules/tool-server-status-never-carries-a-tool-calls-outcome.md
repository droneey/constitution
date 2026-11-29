---
level: must
fact-type: code-maps-value
about: {role: mapper, concept: tool-server}
with: [http]
tightens: null
---

Every **tool server** over HTTP answers by an HTTP **status** only what its transport and its authorization decide. Such **decisions** include those on the `Origin`, the **token**, the **token**'s scope, the protocol version and its **request** headers, the method, and, in a revision that has one, the session. Everything an **MCP tool** **call** decides, a refusal of the right to one object included, it answers as its **tool result**.

## Why

A client reads an HTTP status as the verdict of the transport or the authorization, so a `403` for the right to one object starts a step-up of scope that no token can satisfy, and a tool's failure sent as a status never reaches the language model, which retries blind where the tool's result would tell it what to change — the MCP specification (2025-11-25 and 2026-07-28), whose transport and authorization answer by HTTP statuses while a tool's failure is a result with `isError: true` and a protocol error a JSON-RPC `error`.

## Examples

```text title="Avoid"
POST /mcp HTTP/1.1
{"jsonrpc":"2.0","id":4,"method":"tools/call",
 "params":{"name":"orders_get","arguments":{"orderId":"ord_77"}}}

HTTP/1.1 403 Forbidden
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
POST /mcp HTTP/1.1
{"jsonrpc":"2.0","id":4,"method":"tools/call",
 "params":{"name":"orders_get","arguments":{"orderId":"ord_77"}}}

HTTP/1.1 200 OK
Content-Type: application/json
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{"jsonrpc":"2.0","id":4,"result":{"resultType":"complete","isError":true,
 "content":[{"type":"text","text":"order.not-found: no order ord_77 in this account."}]}}
```
