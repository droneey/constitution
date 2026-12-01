---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: httpx2-response
with: []
tightens: null
---

Every **httpx2 response**'s status is checked by `raise_for_status()` before its **response body** is parsed.

## Why

Httpx2 raises nothing for a `4xx` or `5xx` answer by itself, so a body parsed first reads an error's body by the shape of a success, and the failure the answer carries reaches its caller as a parse problem or as a value.

## Examples

```py title="Avoid"
async def charge(self, amount: Cents) -> PaymentReference:
    response = await self._client.post("/charges", json={"amount": amount})
    return parse_charge(response.content).reference
```

```py title="Prefer"
async def charge(self, amount: Cents) -> PaymentReference:
    response = await self._client.post("/charges", json={"amount": amount})
    response.raise_for_status()
    return parse_charge(response.content).reference
```
