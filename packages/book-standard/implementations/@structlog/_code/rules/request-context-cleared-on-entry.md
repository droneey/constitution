---
level: should
fact-type: value-held-in-runtime-entity
about: {role: value, concept: trace-id}
with: []
tightens: null
---

Every **request**'s or task's middleware clears the context with `clear_contextvars` before it binds the **trace id**.

## Why

A context left uncleared tags a request's records with the id of the request before.

## Examples

```py title="Avoid"
async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
    bind_contextvars(trace_id=read_trace_id(scope))
    await self._app(scope, receive, send)
```

```py title="Prefer"
async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
    clear_contextvars()
    bind_contextvars(trace_id=read_trace_id(scope))
    await self._app(scope, receive, send)
```
