---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: tool-server
with:
- http
tightens: null
---

Every **tool server** over HTTP meant to run on the **user**'s machine requires a **token** on every **request**.

## Why

A server on the loopback without a token serves every process and page on the machine — the MCP specification's security best practices.

## Examples

```pseudo title="Avoid"
let loopbackAddress = "127.0.0.1"
let toolServerPort = 7410

call toolServer.listen({ host: loopbackAddress, port: toolServerPort })
```

```pseudo title="Prefer"
let loopbackAddress = "127.0.0.1"
let toolServerPort = 7410
let serverTokenLengthInBytes = 32
let serverToken = base64url(randomBytes(serverTokenLengthInBytes))

function admit(request)
  if not constantTimeEquals(readBearerToken(request), serverToken) then
    return status(401)

  return next(request)

call writeOwnerOnlyFile(serverTokenPath, serverToken)
call toolServer.use(admit)
call toolServer.listen({ host: loopbackAddress, port: toolServerPort })
```
