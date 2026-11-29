---
level: must
fact-type: code-reaches-outside-system
about: {role: system, concept: remote-system}
with: []
tightens: one-transport-instance-per-system
---

Every **remote system**'s transport instance is an `httpx2.AsyncClient` where the **program** runs an event loop, and an `httpx2.Client` where it runs none.

## Why

A synchronous client blocks the event loop on every call, while a program that runs no loop would start one only to call an asynchronous client.

## Examples

```py title="Avoid"
# src/shop/root/app.py
async def lifespan(app: FastAPI) -> AsyncIterator[AppState]:
    with httpx2.Client(base_url=config.payments_url, timeout=PAYMENTS_TIMEOUT) as payments_client:
        yield {"payments": build_payments_adapter(payments_client)}
```

```py title="Prefer"
# src/shop/root/app.py
async def lifespan(app: FastAPI) -> AsyncIterator[AppState]:
    async with httpx2.AsyncClient(
        base_url=config.payments_url, timeout=PAYMENTS_TIMEOUT
    ) as payments_client:
        yield {"payments": build_payments_adapter(payments_client)}
```
