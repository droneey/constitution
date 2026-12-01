---
level: must
fact-type: value-derived-from-value
about:
  role: derived
  concept: address
with: []
tightens: null
---

Every caller's **address** and scheme are taken from forwarding headers only when a proxy the **program** names set them. They are read from `Forwarded`, or from `X-Forwarded-For` and `X-Forwarded-Proto`, only then, and otherwise from the **connection**.

## Why

A header any caller can write otherwise decides its rate limit, the address the program records for it and whether it is redirected to TLS.

## Examples

```pseudo title="Avoid"
function resolveClientAddress(request)
  return request.headers["X-Forwarded-For"].split(",")[0]
    ?? request.connection.remoteAddress
```

```pseudo title="Prefer"
function resolveClientAddress(request)
  if not config.trustedProxies.has(request.connection.remoteAddress) then
    return request.connection.remoteAddress

  return findLastUntrustedHop(request.headers["X-Forwarded-For"], config.trustedProxies)
```
