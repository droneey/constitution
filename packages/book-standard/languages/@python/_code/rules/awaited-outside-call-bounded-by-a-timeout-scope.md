---
level: must
fact-type: call-carries-value
about: {role: call, concept: call-across-a-process-boundary}
with: []
tightens: outside-call-has-a-timeout
---

Every awaited **call across a process boundary** runs inside `asyncio.timeout`, or the **timeout** scope of the async **library** the project uses. Exempt: a **call** whose **client** bounds the **work** itself.

## Why

An awaited call with no bound holds its task for as long as the other side stays silent, while a scope cancels everything awaited inside it once the deadline passes and raises where it ends, so one deadline covers a whole exchange of calls.

## Examples

```py title="Avoid"
async def quote_shipping(carrier: CarrierClient, parcel: Parcel) -> Money:
    rate = await carrier.rate(parcel)
    return await carrier.fetchSurcharge(rate)
```

```py title="Prefer"
_QUOTE_TIMEOUT_SECONDS: Final = 3


async def quote_shipping(carrier: CarrierClient, parcel: Parcel) -> Money:
    async with asyncio.timeout(_QUOTE_TIMEOUT_SECONDS):
        rate = await carrier.rate(parcel)
        return await carrier.fetchSurcharge(rate)
```
