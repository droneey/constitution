---
level: must
fact-type: artefact-reaches-artefact
about:
  role: reached
  concept: tool-server
with: []
tightens: null
---

Every **tool server** over HTTP meant to run on the **user**'s machine binds only the loopback **address**.

## Why

A server bound to every network interface serves the whole network the machine sits on.

## Examples

```pseudo title="Avoid"
let toolServerAddress = "0.0.0.0"
let toolServerPort = 7410

call toolServer.listen({ host: toolServerAddress, port: toolServerPort })
```

```pseudo title="Prefer"
let toolServerAddress = "127.0.0.1"
let toolServerPort = 7410

call toolServer.listen({ host: toolServerAddress, port: toolServerPort })
```
