---
level: should
fact-type: occurrence-has-measure
about: {role: occurrence, concept: call}
with: []
tightens: null
---

Every **remote system** that keeps failing has the **program**'s **calls** cut back by a circuit breaker or an adaptive **retry** limit. A circuit breaker, past a threshold of **failures** the project sets, fails **calls** at once without reaching the system, and after a pause lets one trial **call** decide whether they resume. An adaptive **retry** limit lets a failed **call** be retried only while **retries** stay within a share of the **calls** that succeed, a share the project sets.

## Why

Calls to a system that is down only wait out their timeouts, hold the program's resources and slow the system's recovery, while a breaker each client keeps trips on its own small view of the system and can deepen an outage of part of it, which a retry limit does not — the circuit breaker pattern; Brooker, "Retries" (2022).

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
