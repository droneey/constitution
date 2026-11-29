---
level: must
fact-type: call-carries-value
about: {role: call, concept: call-across-a-process-boundary}
with: []
tightens: outside-call-has-a-timeout
---

Every synchronous **call across a process boundary** passes `timeout=`. Exempt: a **call** whose **client** bounds the **work** itself.

## Why

A synchronous call with no bound holds its thread for as long as the other side stays silent, and its caller with it.

## Examples

```py title="Avoid"
def fetch_rate(currency: Currency) -> Decimal:
    response = requests.get(f"{_RATES_URL}/{currency}")
    return Decimal(response.json()["rate"])
```

```py title="Prefer"
_RATE_TIMEOUT_SECONDS: Final = 3


def fetch_rate(currency: Currency) -> Decimal:
    response = requests.get(f"{_RATES_URL}/{currency}", timeout=_RATE_TIMEOUT_SECONDS)
    return Decimal(response.json()["rate"])
```
