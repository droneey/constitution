---
level: must
fact-type: function-decides-on-value
about:
  role: value
  concept: token
with: []
tightens: null
---

Every **token** a **tool server** takes under MCP's authorization is checked by its audience against the server's own canonical URI, the `resource` a client names by RFC 8707.

## Why

Only the canonical URI is the same name for the client, the authorization server and the tool server, so an audience checked against any other name either refuses every token issued for this server or accepts one issued for another — RFC 8707.

## Examples

```pseudo title="Avoid"
let ownAudience = "shop-tools"

function verifyToken(token)
  let claims = verifySignedToken(token, issuerKeys)

  if not claims.audience.contains(ownAudience) then
    throw new TokenAudienceRefusedError(claims.audience)

  return claims
```

```pseudo title="Prefer"
let canonicalUri = "https://mcp.shop.example.com"

function verifyToken(token)
  let claims = verifySignedToken(token, issuerKeys)

  if not claims.audience.contains(canonicalUri) then
    throw new TokenAudienceRefusedError(claims.audience)

  return claims
```
