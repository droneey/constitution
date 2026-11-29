---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: client}
with: []
tightens: resource-released-on-every-path
---

Every **client** is opened once around the **program**'s **run**, by `async with`, or by `with` for an `httpx2.Client`.

## Why

`async with` and `with` close the client on every way out, while a client opened outside them is closed only on the path its author wrote, so a failure leaks its sockets.

## Examples

```py title="Avoid"
async def run(config: Config) -> None:
    payments_client = httpx2.AsyncClient(base_url=config.payments_url, timeout=PAYMENTS_TIMEOUT)
    await serve(build_shop_context(payments_client))
    await payments_client.aclose()
```

```py title="Prefer"
async def run(config: Config) -> None:
    async with httpx2.AsyncClient(
        base_url=config.payments_url, timeout=PAYMENTS_TIMEOUT
    ) as payments_client:
        await serve(build_shop_context(payments_client))
```
