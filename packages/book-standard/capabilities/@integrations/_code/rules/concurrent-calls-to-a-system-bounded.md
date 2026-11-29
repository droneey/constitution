---
level: should
fact-type: occurrence-has-measure
about: {role: occurrence, concept: call}
with: []
tightens: null
---

Every **remote system** has a bound on the **calls** in flight to it. A **call** beyond it waits in a bounded queue or fails at once.

## Why

A slow system otherwise holds every connection and worker of the program, and the parts that never call it stop too — the bulkhead pattern.

## Examples

```pseudo title="Avoid"
# root/payment-provider
let paymentProvider = new HttpTransport({
  baseUrl: config.paymentProviderUrl,
  credentials: config.paymentProviderKey
})
```

```pseudo title="Prefer"
# root/payment-provider
let paymentProvider = new HttpTransport({
  baseUrl: config.paymentProviderUrl,
  credentials: config.paymentProviderKey,
  inFlight: { max: 20, queue: 100, whenFull: failAtOnce }
})
```
