---
level: must
fact-type: parse-parses-value
about: {role: from, concept: response-body}
with: []
tightens: null
---

Every **response body** is parsed from its bytes, never through `response.json()`. The **parse** reads `response.content` by the **schema** of the **response body**'s **shape**.

## Why

`response.json()` returns `Any`, which switches the type checker off for every value read from the body — parse, don't validate.

## Examples

```py title="Avoid"
async def charge(self, amount: Cents) -> PaymentReference:
    response = await self._client.post("/charges", json={"amount": amount})
    response.raise_for_status()
    return PaymentReference(response.json()["reference"])
```

```py title="Prefer"
async def charge(self, amount: Cents) -> PaymentReference:
    response = await self._client.post("/charges", json={"amount": amount})
    response.raise_for_status()
    return ChargeAnswer.model_validate_json(response.content).reference
```
