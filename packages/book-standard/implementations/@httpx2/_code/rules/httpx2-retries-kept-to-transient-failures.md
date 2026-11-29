---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: failure}
with: []
tightens: failure-retried-only-when-transient
---

Every **failure** of an httpx2 **call** is retried only when it is a `TimeoutException`, a `NetworkError`, or an **httpx2 response** whose status is `429`, `502`, `503` or `504`.

## Why

Httpx2's `AsyncHTTPTransport` and `HTTPTransport` repeat only a connection that failed to open, so every other retry is the program's own, and one written for another failure waits on an answer that will not change; a proxy answers `502` and `504` for an outage that passes.

## Examples

```py title="Avoid"
def check_is_retried(failure: Exception) -> bool:
    return isinstance(failure, httpx2.HTTPError)
```

```py title="Prefer"
_TRANSIENT_STATUSES: Final = frozenset({429, 502, 503, 504})


def check_is_retried(failure: Exception) -> bool:
    if isinstance(failure, httpx2.HTTPStatusError):
        return failure.response.status_code in _TRANSIENT_STATUSES
    return isinstance(failure, (httpx2.TimeoutException, httpx2.NetworkError))
```
