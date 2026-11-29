---
level: must
fact-type: code-maps-value
about: {role: mapper, concept: tool-server}
with: [accounts, http]
tightens: null
---

Wherever a **tool server** uses MCP's authorization, its **answer** to every **HTTP request** whose **access token** is short of a scope names the scopes required. Its `WWW-Authenticate` names them beside `error="insufficient_scope"`.

## Why

A client learns which scope to ask for only from this answer, so without it the client cannot gain the scope it lacks.

## Examples

```text title="Avoid"
HTTP/1.1 403 Forbidden
WWW-Authenticate: Bearer error="insufficient_scope"
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```

```text title="Prefer"
HTTP/1.1 403 Forbidden
WWW-Authenticate: Bearer error="insufficient_scope", scope="orders:read orders:refund", resource_metadata="https://mcp.shop.example.com/.well-known/oauth-protected-resource"
Strict-Transport-Security: max-age=63072000; includeSubDomains
X-Content-Type-Options: nosniff
```
