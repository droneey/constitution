---
level: must
fact-type: code-receives-dependency
about: {role: code, concept: spec}
with: []
tightens: null
---

Every **spec** fakes the server with an `httpx2.MockTransport` that refuses what the **case** does not expect. Its **handler** answers the **requests** the **case** expects and raises on any other, naming its method and URL; no **library** patches httpx2.

## Why

A patch replaces the library the spec claims to exercise, so the spec passes where the real client would fail, and a fake that answers anything hides a request the code should not make; the transport is the seam the client offers for a fake.

## Examples

```py title="Avoid"
def answer(request: httpx2.Request) -> httpx2.Response:
    return httpx2.Response(200, json={"reference": "pay-1"})


transport = httpx2.MockTransport(answer)
```

```py title="Prefer"
def answer(request: httpx2.Request) -> httpx2.Response:
    if request.method == "POST" and request.url.path == "/charges":
        return httpx2.Response(201, json={"reference": "pay-1"})
    raise UnexpectedRequestError(request.method, str(request.url))


transport = httpx2.MockTransport(answer)
```
