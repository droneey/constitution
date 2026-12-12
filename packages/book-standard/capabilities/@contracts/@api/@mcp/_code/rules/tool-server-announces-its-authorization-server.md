---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: tool-server
with:
- accounts
- http
tightens: null
---

Wherever a **tool server** takes **access tokens** under MCP's authorization,
its refusals tell the client what to obtain.
It publishes its Protected Resource Metadata
(RFC 9728) and names it in the `WWW-Authenticate` of its **answers** with the **status** `401`.
Its **answer** to every **HTTP request** whose **access token** is short of a scope names the scopes
required, beside `error="insufficient_scope"`.

## Why

A client learns where to sign in, and which scope to ask for, only from these answers,
so without them it can neither sign in nor gain the scope it lacks — RFC 9728 and RFC 6750.

## Examples

```text title="Avoid"
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://mcp.shop.example.com/.well-known/oauth-protected-resource"
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

GET /.well-known/oauth-protected-resource HTTP/1.1

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=3600
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff

{
  "resource": "https://mcp.shop.example.com",
  "authorization_servers": ["https://auth.shop.example.com"]
}
```
