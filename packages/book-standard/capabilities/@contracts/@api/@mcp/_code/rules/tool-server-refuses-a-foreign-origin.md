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

Every **tool server** over HTTP answers `403` to every **request**, reading or not,
whose `Origin` is present and not on its allowlist.

## Why

Every call to a tool server may act,
so a reading request from a page the user visits is as dangerous as a writing one.

## Examples

```pseudo title="Avoid"
function admit(request)
  if checkIsWritingCall(request.body)
      and not allowedOrigins.contains(request.headers.origin) then
    return status(403)

  return next(request)
```

```pseudo title="Prefer"
function admit(request)
  let origin = request.headers.origin

  if origin is not <absent> and not allowedOrigins.contains(origin) then
    return status(403)

  return next(request)
```
