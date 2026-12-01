---
level: must
fact-type: diagnostic-written-through-artefact
about:
  role: diagnostic
  concept: log
with:
- observability
tightens: null
---

Every record of Uvicorn's **log** passes the one **telemetry pipeline**. Uvicorn runs with `log_config=None`, so `uvicorn`, `uvicorn.error` and `uvicorn.access` keep no handler of their own and propagate.

## Why

Uvicorn's default `log_config` gives `uvicorn` and `uvicorn.access` handlers of their own and stops them from propagating, so the server's records would skip the masking and the trace id.

It builds on `diagnostics-written-through-a-logger`.

## Examples

```py title="Avoid"
config = uvicorn.Config(
    app,
    host=settings.host,
    port=settings.port,
    timeout_graceful_shutdown=settings.graceful_shutdown_seconds,
)
```

```py title="Prefer"
config = uvicorn.Config(
    app,
    host=settings.host,
    port=settings.port,
    log_config=None,
    timeout_graceful_shutdown=settings.graceful_shutdown_seconds,
)
```
