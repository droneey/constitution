---
level: must
fact-type: value-holds-value
about: {role: whole, concept: exception}
with: []
tightens: null
---

Every **exception** raised inside a **catch clause** to map the one caught is raised `from` it.

## Why

An exception raised without `from` prints as a second failure that happened during handling, not as the mapping of the first, so its reader hunts a bug in the handler that is not there.

## Examples

```py title="Avoid"
try:
    response = await self._client.get(f"/shipments/{tracking_number}")
except httpx.TransportError:
    raise CarrierUnavailableError(tracking_number)
```

```py title="Prefer"
try:
    response = await self._client.get(f"/shipments/{tracking_number}")
except httpx.TransportError as error:
    raise CarrierUnavailableError(tracking_number) from error
```
