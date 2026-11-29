---
level: must
fact-type: occurrence-causes-occurrence
about: {role: cause, concept: request}
with: []
tightens: null
---

Where a **spec**'s **remote transport** serves **captured responses**, every **request** none of them matches fails the **spec**, naming its method and **address**.

## Why

A request nobody captured otherwise gets an empty answer, and the spec passes on code that would fail against the real system — fail fast.

It builds on `test-runs-in-a-sandbox`.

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
