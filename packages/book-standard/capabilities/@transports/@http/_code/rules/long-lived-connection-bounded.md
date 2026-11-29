---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: connection}
with: []
tightens: null
---

Every long-lived **connection**, such as a **WebSocket** or an **event** stream, is closed after an idle time the project sets. A **connection** its caller writes to, such as a **WebSocket**, is idle while no frame arrives from its caller, and one the **program** only writes to, such as an **event** stream, while it sends no **event**.

## Why

Connections a caller left open hold the server's memory and its sockets until it falls.

## Examples

```pseudo title="Avoid"
server.onUpgrade("/orders/live", function(request, socket)
  socket.onMessage(handleMessage))
```

```pseudo title="Prefer"
server.onUpgrade("/orders/live", function(request, socket)
  let idle = new IdleTimer(config.liveIdleTimeout, function()
    socket.close(1001))

  socket.onMessage(function(message)
    idle.reset()
    handleMessage(message)))
```
