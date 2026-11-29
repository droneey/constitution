---
level: should
fact-type: code-makes-call
about: {role: call, concept: call}
with: []
tightens: null
---

No **call** opens a **client** of its own, `httpx2.get` and the **module**'s other **functions** included.

## Why

A client pools its connections, so a client per call pays for a new connection and handshake each time.

## Examples

```py title="Avoid"
async def find_rate(self, currency: Currency) -> ExchangeRate:
    async with httpx2.AsyncClient(timeout=RATES_TIMEOUT) as client:
        response = await client.get(f"{self._base_url}/rates/{currency}")
    response.raise_for_status()
    return RateAnswer.model_validate_json(response.content).rate
```

```py title="Prefer"
async def find_rate(self, currency: Currency) -> ExchangeRate:
    response = await self._client.get(f"/rates/{currency}")
    response.raise_for_status()
    return RateAnswer.model_validate_json(response.content).rate
```
