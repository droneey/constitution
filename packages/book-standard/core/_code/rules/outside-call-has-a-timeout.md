---
level: must
fact-type: call-carries-value
about: {role: call, concept: call-across-a-process-boundary}
with: []
tightens: null
---

Every **call across a process boundary** has a **timeout**.

## Why

A call without a timeout can hang for ever and take its caller with it.

## Examples

```pseudo title="Avoid"
function fetchExchangeRates()
  return http.get(ratesUrl)
```

```pseudo title="Prefer"
function fetchExchangeRates()
  return http.get(ratesUrl, {
    timeout: RATES_TIMEOUT,
  })
```
