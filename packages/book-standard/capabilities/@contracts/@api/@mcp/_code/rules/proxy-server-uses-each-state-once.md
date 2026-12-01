---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: proxy-tool-server
with: []
tightens: null
---

Every **proxy tool server** binds each authorization to its client by a `state` it uses once.

## Why

A `state` used again lets an attacker replay one client's authorization into another's flow.

## Examples

```pseudo title="Avoid"
function onThirdPartyCallback(request)
  let pending = pendingAuthorizations.find(request.query.state)

  if pending is <absent> then
    throw new AuthorizationStateRefusedError()

  return finishAuthorization(pending.clientId, request.query.code)
```

```pseudo title="Prefer"
function onThirdPartyCallback(request)
  let pending = pendingAuthorizations.take(request.query.state)

  if pending is <absent> then
    throw new AuthorizationStateRefusedError()

  return finishAuthorization(pending.clientId, request.query.code)
```
