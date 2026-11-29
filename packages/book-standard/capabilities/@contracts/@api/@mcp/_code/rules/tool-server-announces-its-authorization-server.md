---
level: must
fact-type: code-maps-value
about: {role: mapper, concept: tool-server}
with: [accounts, http]
tightens: null
---

Wherever a **tool server** takes **access tokens** under MCP's authorization, it publishes its Protected Resource Metadata (RFC 9728). It names that metadata in the `WWW-Authenticate` of its **answers** with the **status** `401`.

## Why

A client learns where to sign in only from these answers, so without them it cannot sign in at all — RFC 9728.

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
