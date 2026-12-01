---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: tool-server
with: []
tightens: null
---

Every **tool server** over HTTP on the loopback answers `403` to every **request** whose `Host` is not a loopback name.

## Why

DNS rebinding points a name an attacker owns at the loopback, so a page under that name reaches a server on the user's machine unless its `Host` is checked.

## Examples

```pseudo title="Avoid"
function admit(request)
  return next(request)
```

```pseudo title="Prefer"
let loopbackNames = ["localhost", "127.0.0.1", "[::1]"]

function admit(request)
  if not loopbackNames.contains(stripPort(request.headers.host)) then
    return status(403)

  return next(request)
```
