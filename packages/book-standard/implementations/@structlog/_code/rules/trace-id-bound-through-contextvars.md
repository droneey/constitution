---
level: should
fact-type: value-held-in-runtime-entity
about: {role: value, concept: trace-id}
with: []
tightens: null
---

Every **trace id** is bound through `contextvars`. `merge_contextvars` is the chain's first processor, and the middleware of each **request** or task binds its **trace id** with `bind_contextvars`.

## Why

A trace id passed down by hand is lost at the first library or await that does not carry it.

## Examples

```py title="Avoid"
async def place_order(request: Request) -> Response:
    trace_id = request.headers["traceparent"]
    logger.info("placing order", extra={"trace_id": trace_id})
    return await handle_place_order(request, trace_id)
```

```py title="Prefer"
class TraceMiddleware:
    def __init__(self, app: ASGIApp) -> None:
        self._app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        clear_contextvars()
        bind_contextvars(trace_id=read_trace_id(scope))
        await self._app(scope, receive, send)
```
