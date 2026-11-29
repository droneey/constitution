---
level: must
fact-type: failure-handled-by-code
about: {role: failure, concept: failure}
with: []
tightens: catch-handles-only-what-it-recognises
---

Every **failure** caught by a **catch clause** is caught by one that names the **exception** **types** it handles, never by a bare clause or one that catches `Exception` or `BaseException`. Exempt: a **failure** that reaches a supervisor, the **handler of last resort** or the **code** where an **optional part** is called.

## Why

A broad clause catches the defects it never meant to handle along with the failure it did, and, bare or as `BaseException`, the cancellation too.

## Examples

```py title="Avoid"
async def fetch_exchange_rate(rates: RatesClient, currency: Currency) -> Decimal:
    try:
        return await rates.fetch(currency)
    except Exception:
        return rates.find_last_known(currency)
```

```py title="Prefer"
async def fetch_exchange_rate(rates: RatesClient, currency: Currency) -> Decimal:
    try:
        return await rates.fetch(currency)
    except RatesUnavailableError:
        return rates.find_last_known(currency)
```
