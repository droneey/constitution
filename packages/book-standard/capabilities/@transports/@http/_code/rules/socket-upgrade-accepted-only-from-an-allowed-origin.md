---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: websocket
with: []
tightens: null
---

Every credentialed **WebSocket** upgrade is accepted only from the **program**'s own **origin** or one its allowlist names. Exempt: an upgrade with no `Origin`, which no browser sends.

## Why

An upgrade is a `GET` no cross-origin policy guards, so without the check any page the person visits opens a socket with their cookies.

## Examples

```pseudo title="Avoid"
server.onUpgrade("/orders/live", function(request, socket)
  let person = readSession(request.cookies)

  accept(socket, person))
```

```pseudo title="Prefer"
server.onUpgrade("/orders/live", function(request, socket)
  let origin = request.headers["Origin"]

  if origin is not <absent>
      and origin != config.ownOrigin
      and not allowedOrigins.has(origin) then
    return socket.refuse(403)

  accept(socket, readSession(request.cookies)))
```
