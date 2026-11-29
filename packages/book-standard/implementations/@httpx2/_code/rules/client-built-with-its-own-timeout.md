---
level: must
fact-type: call-carries-value
about: {role: call, concept: call}
with: []
tightens: null
---

Every **client** is built with its own `httpx2.Timeout`. A **call** that needs another passes `timeout=`, and no **client** and no **call** passes `timeout=None`.

## Why

The default of five seconds is nobody's choice for a given system, and `None` lets a call hang for as long as the server keeps the connection open.

## Examples

```py title="Avoid"
async with httpx2.AsyncClient(base_url=config.payments_url, timeout=None) as payments_client:
    yield build_payments_adapter(payments_client)
```

```py title="Prefer"
PAYMENTS_TIMEOUT: Final = httpx2.Timeout(3.0, connect=1.0)

async with httpx2.AsyncClient(
    base_url=config.payments_url, timeout=PAYMENTS_TIMEOUT
) as payments_client:
    yield build_payments_adapter(payments_client)
```
