---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: request
with: []
tightens: null
---

Every **request** whose **message body** is in a media type its **operation** does not declare is
refused with `415`, before that **message body** is read.
An **operation** that takes `application/json`, for one,
accepts neither `text/plain` nor a form encoding.

## Why

A page on another origin sends `text/plain` and form bodies without a preflight,
so an API that reads them as `application/json` accepts forged writes.

## Examples

```pseudo title="Avoid"
function onCreateOrder(request)
  let body = parseJson(request.readBody())

  return created(placeOrder(parseCreateOrderInput(body)))
```

```pseudo title="Prefer"
function onCreateOrder(request)
  if getMediaType(request.headers["Content-Type"]) != "application/json" then
    return unsupportedMediaType()

  let body = parseJson(request.readBody())

  return created(placeOrder(parseCreateOrderInput(body)))
```
