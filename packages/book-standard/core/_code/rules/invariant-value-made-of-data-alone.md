---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: invariant-value
with: []
tightens: null
---

Every **invariant value** is made of data alone, holding no **function**, handle or connection.

## Why

A value made of more than data loses the rest when it crosses a cache, an address or storage.

## Examples

```pseudo title="Avoid"
type Money = {
  cents: Int,
  currency: Currency,
  rates: ExchangeRateClient,
}
```

```pseudo title="Prefer"
type Money = {
  cents: Int,
  currency: Currency,
}
```
