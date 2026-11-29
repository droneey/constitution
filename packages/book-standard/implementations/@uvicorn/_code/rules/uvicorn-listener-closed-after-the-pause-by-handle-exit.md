---
level: must
fact-type: code-runs-work
about: {role: runner, concept: server}
with: []
tightens: server-stop-waits-out-its-pause-for-routing
---

Every Uvicorn **server** the **composition root** runs closes its **listener** only after its **pause for routing** has passed. The root runs a `uvicorn.Server` whose `handle_exit` sets `should_exit` once the pause has passed, never `uvicorn.run` or the `uvicorn` command, which build a **server** of their own. Exempt: a second stop signal.

## Why

Uvicorn's own `handle_exit` sets `should_exit` on the first SIGINT or SIGTERM, the server then closes its listener at once, and `uvicorn.Config` offers no wait before that close, only `timeout_graceful_shutdown` after it, so the requests its routers still send are refused (uvicorn 0.54). A second stop signal asks for the server to go now, so `handle_exit` may then set `should_exit` at once.

## Examples

```py title="Avoid"
# src/shop/root/serve.py
def serve(app: ASGIApp, settings: Settings) -> None:
    uvicorn.run(app, host=settings.host, port=settings.port)
```

```py title="Prefer"
# src/shop/root/serve.py
class PausingServer(uvicorn.Server):
    def __init__(self, config: uvicorn.Config, routing_pause: timedelta) -> None:
        super().__init__(config)
        self._routing_pause = routing_pause
        self._is_stopping = False

    def handle_exit(self, sig: int, frame: FrameType | None) -> None:
        if self._is_stopping:
            self.should_exit = True
            return
        self._is_stopping = True
        asyncio.get_running_loop().call_later(self._routing_pause.total_seconds(), self._exit)

    def _exit(self) -> None:
        self.should_exit = True
```
