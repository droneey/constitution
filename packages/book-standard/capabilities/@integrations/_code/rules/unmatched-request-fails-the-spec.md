---
level: must
fact-type: occurrence-causes-occurrence
about:
  role: cause
  concept: request
with: []
tightens: null
---

Where a **spec**'s **remote transport** serves **captured responses**,
every **request** none of them matches fails the **spec**, naming its method and **address**.
Every **captured response** is verified against the system that gave it:
it is captured again and any difference is reported.
Exempt: from the second sentence, a system of the same **repository**,
which is checked against its own **contract**.

## Why

A request nobody captured gets an empty answer,
and a remote system changes its answers without telling anyone,
so a spec on an old capture passes while the program breaks — contract testing.

## Examples

```pseudo title="Avoid"
# __tests__/support/captured-transport
function respond(request)
  let capture = captures.find(request)

  return capture?.response ?? { status: 200, body: {} }  # an empty answer for a request nobody captured
```

```pseudo title="Prefer"
# __tests__/support/captured-transport
function respond(request)
  let capture = captures.find(request)

  if capture is <absent> then
    throw new UnmatchedRequestError(request.method + " " + request.url)

  return capture.response
```
