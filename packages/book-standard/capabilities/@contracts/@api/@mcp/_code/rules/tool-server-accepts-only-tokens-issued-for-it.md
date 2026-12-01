---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: tool-server
with:
- accounts
tightens: null
---

Every **tool server** accepts only **access tokens** issued for it, checking their audience against its own canonical URI. That URI is the `resource` a client names by RFC 8707.

## Why

A token issued for another service and accepted here lets whoever holds it reach this server too, and only the canonical URI is the same name for the client, the authorization server and the tool server — RFC 8707.

## Examples

```pseudo title="Avoid"
function verifyToken(token)
  return verifySignedToken(token, issuerKeys)
```

```pseudo title="Prefer"
let canonicalUri = "https://mcp.shop.example.com"

function verifyToken(token)
  let claims = verifySignedToken(token, issuerKeys)

  if not claims.audience.contains(canonicalUri) then
    throw new TokenAudienceRefusedError(claims.audience)

  return claims
```
