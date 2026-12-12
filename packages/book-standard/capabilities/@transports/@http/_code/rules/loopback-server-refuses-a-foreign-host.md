---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: http-request
with: []
tightens: null
---

Every **HTTP request** a **program** meant to run on the **user**'s machine serves on the loopback
is refused with `403` when its `Host` is not a loopback name.

## Why

DNS rebinding points a name an attacker owns at the loopback,
so a page under that name reaches a server on the user's machine unless its `Host` is checked.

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
