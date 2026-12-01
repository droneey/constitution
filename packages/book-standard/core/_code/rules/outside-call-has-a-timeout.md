---
level: must
fact-type: call-carries-value
about:
  role: call
  concept: call-across-a-process-boundary
with: []
tightens: null
---

Every **call across a process boundary** has a **timeout** and ends when its caller stops waiting. The **timeout** is sized to the system it calls and to what the **call** does, never left at its **library**'s default. Its caller can cancel it. While a **request** or a job has a **deadline**, it takes the time that **deadline** has left, never a **timeout** of its own longer than that, and is not made once that time is spent. One whose result streams to a **user** can be stopped by that **user**. Every use case hands every port call its own **cancellation** and its **deadline**, whether or not the port crosses a **process** boundary. Exempt: from the third sentence, a synchronous **call** bounded by its own **timeout**, and from the last, a use case whose every port call is synchronous, as no **cancellation** can interrupt either.

## Why

A call without a timeout can hang for ever and take its caller with it, and a call that cannot be cancelled, or keeps a full timeout past its caller's deadline, keeps working, holding its connection, for a caller who left. A use case cannot see which port calls cross a boundary, so it hands every one both — deadline propagation.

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
