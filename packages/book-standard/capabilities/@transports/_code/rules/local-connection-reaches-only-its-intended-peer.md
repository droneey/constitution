---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: local-connection
with: []
tightens: null
---

Every **local connection** the **program** opens or accepts reaches only the peer it is meant for. It does so through a socket file in a **folder** only the **program**'s **user** can open, a check of the **user** the peer runs as, a loopback socket bound exclusively, or a **token** the peer presents. Exempt: a **connection** the **program** opens to a peer its **host** runs and names to it, such as a **store**, a cache or a proxy on the loopback.

## Why

A local connection needs no encryption, yet another user's process on the same machine, or another program sharing its loopback, can listen where the program expects its peer or connect where it expects its own, so a connection that checks nothing hands that process what the program sends and takes its requests for the peer's — RFC 8252.

## Examples

```pseudo title="Avoid"
# desktop/sync/agent-socket
let socket = listen("/tmp/sync-agent.sock")

socket.onConnection(function(peer)
  serve(peer))
```

```pseudo title="Prefer"
# desktop/sync/agent-socket
let folder = createFolder(readUserRuntimeFolder() + "/sync", { mode: ownerOnly })
let socket = listen(folder + "/agent.sock")

socket.onConnection(function(peer)
  if peer.user != readCurrentUser() then
    return peer.close()

  serve(peer))
```
