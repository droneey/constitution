---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: call}
with: []
tightens: null
---

Outside a **saga's step** or **compensation**, every **call**'s **retries** are written in its **adapter**, never set by `AsyncHTTPTransport(retries=…)` or `HTTPTransport(retries=…)`.

## Why

The transport's own retries know no status, no backoff and no method, and repeat at a second level beside the adapter's, while the adapter knows which of its calls repeat safely.

## Examples

```py title="Avoid"
# src/shop/root/app.py
async with httpx2.AsyncClient(
    transport=httpx2.AsyncHTTPTransport(retries=3), timeout=PAYMENTS_TIMEOUT
) as payments_client:
    yield {"payments": build_payments_adapter(payments_client)}
```

```py title="Prefer"
# src/shop/features/payments/infrastructure/payments_adapter.py
async def find_charge(self, charge_id: ChargeId) -> Charge:
    return await retry_transient(
        lambda: self._fetch_charge(charge_id),
        attempts=3,
        backoff=JITTERED_BACKOFF,
        is_retried=check_is_retried,
    )
```
