---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: websocket
with:
- accounts
tightens: null
---

Every **WebSocket** that acts for a signed-in **person** acts only while
that **person**'s **session** is valid.
It checks their **credentials** at the upgrade, and closes once that **session** ends.

## Why

A socket outlives the request that opened it,
so one checked only at its upgrade keeps acting for a person who signed out in another tab,
or whose session was ended because it was stolen.

## Examples

```pseudo title="Avoid"
server.onUpgrade("/orders/live", function(request, socket)
  let session = sessions.verify(request.cookies["session"])

  if session is <absent> then
    return socket.refuse(401)

  socket.onMessage(function(message)
    handleMessage(session.person, message)))  # acts after sign-out
```

```pseudo title="Prefer"
server.onUpgrade("/orders/live", function(request, socket)
  let session = sessions.verify(request.cookies["session"])

  if session is <absent> then
    return socket.refuse(401)

  sessions.onEnd(session.id, function()
    socket.close(1008))

  socket.onMessage(function(message)
    handleMessage(session.person, message)))
```
