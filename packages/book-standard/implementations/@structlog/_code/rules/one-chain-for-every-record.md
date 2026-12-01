---
level: must
fact-type: diagnostic-written-through-artefact
about:
  role: diagnostic
  concept: log
with: []
tightens: null
---

Every record of the **log** passes one structlog chain over the **standard library**. The root handler's `ProcessorFormatter` runs the same processors in `foreign_pre_chain`. Each **request** or task clears the context with `clear_contextvars` before binding its **trace id**. Only the **composition root** calls `structlog.configure` and sets that handler, and no other **code** adds a handler or calls `logging.basicConfig`, which adds one.

## Why

Foreign records otherwise skip the processors, and an uncleared context tags a record with the last request's id — structlog.

## Examples

```py title="Avoid"
structlog.configure(processors=[merge_contextvars, add_log_level, mask_secrets, JSONRenderer()])
logging.basicConfig(level=logging.INFO)
```

```py title="Prefer"
shared_processors: list[Processor] = [merge_contextvars, add_log_level, ExtraAdder(), mask_secrets]
formatter = ProcessorFormatter(
    foreign_pre_chain=shared_processors,
    processors=[ProcessorFormatter.remove_processors_meta, dict_tracebacks, JSONRenderer()],
)
handler = logging.StreamHandler()
handler.setFormatter(formatter)
logging.getLogger().addHandler(handler)
```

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
