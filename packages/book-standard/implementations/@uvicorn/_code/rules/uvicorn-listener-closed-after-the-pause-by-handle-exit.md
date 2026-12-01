---
level: must
fact-type: code-runs-work
about:
  role: runner
  concept: server
with: []
tightens: server-stop-waits-out-its-pause-for-routing
---

Every Uvicorn **server** the **composition root** runs closes its **listener** only after its **pause for routing** has passed. The root runs a `uvicorn.Server` whose `handle_exit` sets `should_exit` once the pause has passed, never `uvicorn.run` or the `uvicorn` command, which build a **server** of their own. Every FastMCP **server** served over HTTP runs as its `http_app()` on such a `uvicorn.Server`, never through `run()` or `run_http_async()`, which also build one of their own. Every such **server**'s `uvicorn.Config` sets `timeout_graceful_shutdown`, never leaving it `None`. Exempt: from the first two sentences, a second stop signal.

## Why

Uvicorn's own `handle_exit` sets `should_exit` on the first SIGINT or SIGTERM, the server then closes its listener at once, and `uvicorn.Config` offers no wait before that close, only `timeout_graceful_shutdown` after it, so the requests its routers still send are refused (uvicorn 0.54); `run_http_async` builds a `uvicorn.Server` of its own on which the root can override no `handle_exit` (fastmcp 4.1.6). A second stop signal asks for the server to go now, so `handle_exit` may then set `should_exit` at once. A `timeout_graceful_shutdown` of `None` waits for the requests in flight without end, and the app's `lifespan` shutdown runs only after that wait.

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

```py title="Avoid"
# src/shop/main.py
async def main() -> None:
    server = build_server(build_shop_context(load_config()))
    await server.run_http_async(host="127.0.0.1", port=8000)
```

```py title="Prefer"
# src/shop/root/serve.py
def build_http_server(server: FastMCP, config: Config) -> uvicorn.Server:
    return PausingServer(
        uvicorn.Config(
            server.http_app(),
            host=config.host,
            port=config.port,
            timeout_graceful_shutdown=config.drain_timeout.total_seconds(),
        ),
        routing_pause=config.routing_pause,
    )
```
