---
level: should
fact-type: occurrence-has-measure
about:
  role: occurrence
  concept: call
with: []
tightens: null
---

Every **remote system** is guarded by a bulkhead and a circuit breaker
or an adaptive **retry** limit.
The **calls** in flight to it are bounded,
a **call** beyond the bound waiting in a bounded queue or failing at once.
While it keeps failing, the **program**'s **calls** to it are cut back by a circuit breaker
or by **retries** held within a share of the **calls** that succeed, a share the project sets.

## Why

A slow system holds every connection and worker of the program and calls to a system
that is down slow its recovery, while a breaker each client keeps trips on its own small view,
which a retry budget does not — the bulkhead and circuit breaker patterns; Brooker,
"Retries" (2022).

## Examples

```pseudo title="Avoid"
# root/payment-provider
let paymentProvider = new HttpTransport({
  baseUrl: config.paymentProviderUrl,
  credentials: config.paymentProviderKey,
  inFlight: { max: 20, queue: 100, whenFull: failAtOnce },
  retries: 3  # each call retried, however many fail
})
```

```pseudo title="Prefer"
# root/payment-provider
let paymentProvider = new HttpTransport({
  baseUrl: config.paymentProviderUrl,
  credentials: config.paymentProviderKey,
  inFlight: { max: 20, queue: 100, whenFull: failAtOnce },
  retryBudget: { shareOfSuccesses: 0.1 }
})
```
