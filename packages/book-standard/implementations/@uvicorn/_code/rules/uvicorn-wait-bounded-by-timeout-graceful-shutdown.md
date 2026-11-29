---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: server}
with: []
tightens: server-stop-bound-shorter-than-the-hosts-grace
---

Every `uvicorn.Config` the **composition root** builds for a Uvicorn **server** sets `timeout_graceful_shutdown`, never leaving it `None`.

## Why

The default `None` waits for the requests in flight without end, so one request or stream that never ends holds the stop until the host kills the process, and the app's `lifespan` shutdown, which runs after that wait, never runs (uvicorn 0.54).

## Examples

```py title="Avoid"
config = uvicorn.Config(app, host=settings.host, port=settings.port, log_config=None)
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
